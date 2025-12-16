import { getDbPool } from "../db/config.js"
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

interface AuthResponse {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone_number: string;
    user_type: 'admin' | 'user';
    created_at: Date;
}

// Register new user
export const registerUserService = async (
    first_name: string, 
    last_name: string, 
    email: string, 
    phone_number: string, 
    password: string, 
    user_type: string = 'user'
): Promise<string> => {
    const db = await getDbPool();
    
    console.log('📝 Registration - Original password:', password);
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log('🔑 Registration - Hashed password:', hashedPassword);
    console.log('📏 Registration - Hash length:', hashedPassword.length);
    
    const query = `
        INSERT INTO Users (first_name, last_name, email, phone_number, password, user_type) 
        OUTPUT INSERTED.* 
        VALUES (@first_name, @last_name, @email, @phone_number, @password, @user_type)
    `;
    
    try {
        const result = await db.request()
            .input('first_name', first_name)
            .input('last_name', last_name)
            .input('email', email)
            .input('phone_number', phone_number)
            .input('password', hashedPassword)
            .input('user_type', user_type)
            .query(query);
        
        console.log('✅ Registration result - rows affected:', result.rowsAffected[0]);
        
        return result.rowsAffected[0] === 1 ? "User registered successfully 🎊" : "Failed to register user";
    } catch (error) {
        console.error('💥 Registration error:', error);
        throw error;
    }
}

// Login user - UPDATED WITH TEMPORARY FIX
export const loginUserService = async (
    email: string, 
    password: string
): Promise<{ user: AuthResponse; token: string } | null> => {
    const db = await getDbPool();
    
    console.log('🔐 Login service called with:', { email, password: '***' });
    
    const query = 'SELECT user_id, first_name, last_name, email, phone_number, password, user_type, created_at, updated_at FROM Users WHERE email = @email';
    
    try {
        const result = await db.request()
            .input('email', email)
            .query(query);
        
        const user = result.recordset[0];
        
        console.log('👤 User found in database:', user ? {
            user_id: user.user_id,
            email: user.email,
            password_length: user.password?.length,
            user_type: user.user_type
        } : 'No user found');
        
        if (!user) {
            console.log('❌ No user found with email:', email);
            return null;
        }
        
        // TEMPORARY FIX: Check if password is plain text or hashed
        let isPasswordValid = false;
        
        if (user.password.startsWith('$2b$')) {
            // Password is hashed - use bcrypt.compare
            isPasswordValid = await bcrypt.compare(password, user.password);
            console.log('🔑 Using bcrypt comparison (hashed password)');
        } else {
            // Password is plain text - direct comparison
            isPasswordValid = password === user.password;
            console.log('🔑 Using direct comparison (plain text password)');
        }
        
        console.log('✅ Password valid:', isPasswordValid);
        
        if (!isPasswordValid) {
            console.log('❌ Password verification failed');
            return null;
        }
        
        // Generate JWT token
        const token = jwt.sign(
            { 
                user_id: user.user_id, 
                email: user.email, 
                user_type: user.user_type 
            },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '7d' }
        );
        
        // Remove password from user object
        const { password: _, ...userWithoutPassword } = user;
        
        console.log('🎊 Login successful! Generated token for user:', userWithoutPassword.email);
        
        return {
            user: userWithoutPassword,
            token
        };
        
    } catch (error) {
        console.error('💥 Login service error:', error);
        throw error;
    }
}

// Get current user profile
export const getCurrentUserService = async (user_id: number): Promise<AuthResponse | null> => {
    const db = await getDbPool();
    const query = 'SELECT user_id, first_name, last_name, email, phone_number, user_type, created_at, updated_at FROM Users WHERE user_id = @user_id';
    
    try {
        const result = await db.request()
            .input('user_id', user_id)
            .query(query);
        return result.recordset[0] || null;
    } catch (error) {
        console.error('💥 Get user profile error:', error);
        throw error;
    }
}

// Change password
export const changePasswordService = async (
    user_id: number,
    current_password: string,
    new_password: string
): Promise<string> => {
    const db = await getDbPool();
    
    try {
        // First get user with password
        const userQuery = 'SELECT password FROM Users WHERE user_id = @user_id';
        const userResult = await db.request()
            .input('user_id', user_id)
            .query(userQuery);
        
        const user = userResult.recordset[0];
        
        if (!user) {
            return "User not found";
        }
        
        // Verify current password
        const isCurrentPasswordValid = await bcrypt.compare(current_password, user.password);
        
        if (!isCurrentPasswordValid) {
            return "Current password is incorrect";
        }
        
        // Hash new password
        const hashedNewPassword = await bcrypt.hash(new_password, 10);
        
        // Update password
        const updateQuery = 'UPDATE Users SET password = @password WHERE user_id = @user_id';
        const updateResult = await db.request()
            .input('password', hashedNewPassword)
            .input('user_id', user_id)
            .query(updateQuery);
        
        return updateResult.rowsAffected[0] === 1 ? "Password changed successfully 🎊" : "Failed to change password";
    } catch (error) {
        console.error('💥 Change password error:', error);
        throw error;
    }
}