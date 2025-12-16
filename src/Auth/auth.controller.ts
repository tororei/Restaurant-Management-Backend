import { type Context } from "hono"
import * as authServices from "../Auth/auth.services.js"

// Register new user
export const register = async (c: Context) => {
    const body = await c.req.json() as { 
        first_name: string, 
        last_name: string, 
        email: string, 
        phone_number: string,
        password: string,
        user_type?: 'admin' | 'user'
    }

    try {
        // Check if user email already exists
        const userServices = await import('../Users/user.services.js');
        const emailCheck = await userServices.getUserByEmailService(body.email);
        if (emailCheck !== null) {
            return c.json({ error: 'Email already exists' }, 400);
        }

        // Set default user_type if not provided
        const userType = body.user_type || 'user';

        // Register user
        const result = await authServices.registerUserService(
            body.first_name, 
            body.last_name, 
            body.email, 
            body.phone_number,
            body.password,
            userType
        );
        
        if (result === "User registered successfully 🎊") {
            return c.json({ message: result }, 201);
        }
        return c.json({ error: 'Failed to register user' }, 500);
    } catch (error) {
        console.error('Error registering user:', error);
        return c.json({ error: 'Failed to register user' }, 500);
    }
}

// Login user
export const login = async (c: Context) => {
    const body = await c.req.json() as { 
        email: string, 
        password: string
    }

    try {
        const result = await authServices.loginUserService(body.email, body.password);
        
        if (result === null) {
            return c.json({ error: 'Invalid email or password' }, 401);
        }

        return c.json({ 
            message: 'Login successful 🎊',
            user: result.user,
            token: result.token
        }, 200);
    } catch (error) {
        console.error('Error logging in:', error);
        return c.json({ error: 'Failed to login' }, 500);
    }
}

// Get current user profile
export const getProfile = async (c: Context) => {
    try {
        // Get user from token (you'll need to implement middleware for this)
        const user_id = c.get('user_id'); 
        
        if (!user_id) {
            return c.json({ error: 'Unauthorized' }, 401);
        }

        const result = await authServices.getCurrentUserService(user_id);
        if (result === null) {
            return c.json({ error: 'User not found' }, 404);
        }
        
        return c.json({ user: result });
    } catch (error) {
        console.error('Error fetching profile:', error);
        return c.json({ error: 'Failed to fetch profile' }, 500);
    }
}

// Change password
export const changePassword = async (c: Context) => {
    const body = await c.req.json() as { 
        current_password: string,
        new_password: string
    }

    try {
        // Get user from token
        const user_id = c.get('user_id'); 
        
        if (!user_id) {
            return c.json({ error: 'Unauthorized' }, 401);
        }

        const result = await authServices.changePasswordService(
            user_id,
            body.current_password,
            body.new_password
        );
        
        if (result === "User not found") {
            return c.json({ error: result }, 404);
        }
        
        if (result === "Current password is incorrect") {
            return c.json({ error: result }, 400);
        }
        
        if (result === "Password changed successfully 🎊") {
            return c.json({ message: result }, 200);
        }
        
        return c.json({ error: 'Failed to change password' }, 500);
    } catch (error) {
        console.error('Error changing password:', error);
        return c.json({ error: 'Failed to change password' }, 500);
    }
}