import type { Context, Next } from 'hono'

interface RateLimitConfig {
    windowMs: number;    // Time window in milliseconds
    max: number;         // Maximum number of requests per window
    message?: string;    // Custom error message
    statusCode?: number; // HTTP status code for rate limit exceeded
}

interface RateLimitStore {
    [key: string]: {
        count: number;
        resetTime: number;
    }
}

class RateLimiter {
    private store: RateLimitStore = {};
    private windowMs: number;
    private max: number;
    private message: string;
    private statusCode: number;

    constructor(config: RateLimitConfig) {
        this.windowMs = config.windowMs;
        this.max = config.max;
        this.message = config.message || 'Too many requests, please try again later.';
        this.statusCode = config.statusCode || 429;
    }

    private getKey(identifier: string): string {
        return `rate_limit:${identifier}`;
    }

    private cleanup(): void {
        const now = Date.now();
        for (const key in this.store) {
            if (this.store[key].resetTime <= now) {
                delete this.store[key];
            }
        }
    }

    check(identifier: string): { allowed: boolean; remaining: number; resetTime: number } {
        this.cleanup();
        
        const key = this.getKey(identifier);
        const now = Date.now();
        
        if (!this.store[key] || this.store[key].resetTime <= now) {
            // New window or expired window
            this.store[key] = {
                count: 1,
                resetTime: now + this.windowMs
            };
            return {
                allowed: true,
                remaining: this.max - 1,
                resetTime: this.store[key].resetTime
            };
        }

        // Existing window
        if (this.store[key].count >= this.max) {
            return {
                allowed: false,
                remaining: 0,
                resetTime: this.store[key].resetTime
            };
        }

        this.store[key].count++;
        return {
            allowed: true,
            remaining: this.max - this.store[key].count,
            resetTime: this.store[key].resetTime
        };
    }
}

// Rate limiters specifically for user restrictions
export const userReadLimiter = new RateLimiter({
    windowMs: 60 * 1000, // 1 minute
    max: 30, // Users can only make 30 read requests per minute
    message: 'Rate limit exceeded for user access. Please slow down.'
});

export const userWriteLimiter = new RateLimiter({
    windowMs: 60 * 1000, // 1 minute
    max: 10, // Users can only make 10 write requests per minute
    message: 'Rate limit exceeded for user modifications. Please slow down.'
});

export const userStrictLimiter = new RateLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Users limited to 100 total requests per 15 minutes
    message: 'Heavy usage detected. Please wait before making more requests.'
});

// Admin has no limits (high limits)
export const adminLimiter = new RateLimiter({
    windowMs: 60 * 1000, // 1 minute
    max: 1000, // Very high limit for admins (effectively unlimited)
    message: 'Admin rate limit exceeded.' // Should rarely be hit
});

// Authentication rate limits (same for everyone)
export const authRateLimiter = new RateLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Only 5 login attempts per 15 minutes for security
    message: 'Too many login attempts. Please try again later.'
});

// Middleware that applies rate limits based on user type
export const userRateLimit = () => {
    return async (c: Context, next: Next) => {
        const userType = c.get('user_type');
        const userId = c.get('user_id');
        
        // If no user is authenticated, treat as public/user
        if (!userType || !userId) {
            return applyUserLimits(c, next);
        }

        // Admin users get unlimited access
        if (userType === 'admin') {
            await next();
            return;
        }

        // Regular users get rate limited
        return applyUserLimits(c, next, userId);
    };
}

// Helper function to apply user rate limits
const applyUserLimits = async (c: Context, next: Next, userId?: number) => {
    const identifier = userId ? `user:${userId}` : `ip:${getClientIP(c)}`;
    
    // Check both strict and specific limiters
    const strictResult = userStrictLimiter.check(identifier);
    const method = c.req.method;
    
    // Choose the appropriate limiter based on HTTP method
    const specificLimiter = method === 'GET' ? userReadLimiter : userWriteLimiter;
    const specificResult = specificLimiter.check(identifier);

    if (!strictResult.allowed || !specificResult.allowed) {
        return c.json({
            error: 'Rate limit exceeded. Please slow down your requests.',
            retryAfter: Math.ceil((strictResult.resetTime - Date.now()) / 1000)
        }, 429);
    }

    // Add rate limit headers
    c.header('X-RateLimit-Limit-Read', userReadLimiter['max'].toString());
    c.header('X-RateLimit-Remaining-Read', specificResult.remaining.toString());
    c.header('X-RateLimit-Limit-Write', userWriteLimiter['max'].toString());
    c.header('X-RateLimit-Limit-Total', userStrictLimiter['max'].toString());
    c.header('X-RateLimit-Remaining-Total', strictResult.remaining.toString());
    
    await next();
}

// Auth-specific rate limiting (applies to everyone)
export const authRateLimit = () => {
    return async (c: Context, next: Next) => {
        const identifier = `auth:${getClientIP(c)}`;
        const result = authRateLimiter.check(identifier);
        
        if (!result.allowed) {
            return c.json({
                error: authRateLimiter['message'],
                retryAfter: Math.ceil((result.resetTime - Date.now()) / 1000)
            }, 429);
        }

        c.header('X-RateLimit-Limit-Auth', authRateLimiter['max'].toString());
        c.header('X-RateLimit-Remaining-Auth', result.remaining.toString());
        
        await next();
    };
}

// Helper function to get client IP
const getClientIP = (c: Context): string => {
    return c.req.header('x-forwarded-for') || 
           c.req.header('x-real-ip') || 
           'unknown';
}

// Public access rate limiting (for unauthenticated endpoints)
export const publicRateLimit = () => {
    return async (c: Context, next: Next) => {
        const identifier = `public:${getClientIP(c)}`;
        const result = userReadLimiter.check(identifier);
        
        if (!result.allowed) {
            return c.json({
                error: 'Too many requests from your IP address. Please slow down.',
                retryAfter: Math.ceil((result.resetTime - Date.now()) / 1000)
            }, 429);
        }

        c.header('X-RateLimit-Limit-Public', userReadLimiter['max'].toString());
        c.header('X-RateLimit-Remaining-Public', result.remaining.toString());
        
        await next();
    };
}