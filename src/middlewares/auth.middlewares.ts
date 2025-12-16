// middlewares/auth.middlewares.js
import type { Context, Next } from 'hono'
import jwt from 'jsonwebtoken'

// JWT Authentication Middleware
export const authMiddleware = async (c: Context, next: Next) => {
    console.log('🔐 Auth Middleware - Checking token...')
    const authHeader = c.req.header('Authorization')
    console.log('📨 Authorization Header:', authHeader)
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        console.log('❌ No valid Bearer token found')
        return c.json({ error: 'No token provided' }, 401)
    }
    
    const token = authHeader.split(' ')[1]
    console.log('✅ Token extracted, length:', token.length)
    console.log('🔍 Full token:', token)
    console.log('🔑 JWT Secret exists:', !!process.env.JWT_SECRET)
    console.log('🔑 JWT Secret length:', process.env.JWT_SECRET?.length)
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as any
        console.log('✅ Token decoded successfully:', {
            user_id: decoded.user_id,
            email: decoded.email,
            user_type: decoded.user_type,
            iat: decoded.iat,
            exp: decoded.exp
        })
        
        // Check if token is expired
        const currentTime = Math.floor(Date.now() / 1000)
        console.log('⏰ Current time:', currentTime)
        console.log('⏰ Token expiration:', decoded.exp)
        console.log('⏰ Token issued at:', decoded.iat)
        console.log('⏰ Is expired?', currentTime > decoded.exp)
        
        if (currentTime > decoded.exp) {
            console.log('❌ Token has expired')
            return c.json({ error: 'Token expired' }, 401)
        }
        
        // Store user info in context
        c.set('user', {
            user_id: decoded.user_id,
            email: decoded.email,
            user_type: decoded.user_type
        })
        
        await next()
    } catch (error: unknown) {
        console.error('❌ JWT verification error occurred')
        
        // Type-safe error handling
        if (error instanceof Error) {
            console.error('❌ Error message:', error.message)
            console.error('❌ Error name:', error.name)
            
            if (error.name === 'TokenExpiredError') {
                return c.json({ error: 'Token expired' }, 401)
            } else if (error.name === 'JsonWebTokenError') {
                return c.json({ error: 'Invalid token' }, 401)
            } else {
                return c.json({ error: 'Invalid or expired token' }, 401)
            }
        } else {
            console.error('❌ Unknown error type:', error)
            return c.json({ error: 'Authentication failed' }, 401)
        }
    }
}

// Admin Authorization Middleware
export const adminMiddleware = async (c: Context, next: Next) => {
    console.log('👑 Admin Middleware - Checking permissions...')
    const user = c.get('user')
    console.log('📋 User from context:', user)
    
    if (!user || user.user_type !== 'admin') {
        console.log('❌ Admin access denied. User type:', user?.user_type)
        return c.json({ 
            success: false,
            error: 'Admin access required. Only administrators can perform this action.' 
        }, 403)
    }
    
    console.log('✅ Admin access granted')
    await next()
}