import { getDbPool } from "../db/config.js"

interface UserResponse {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone_number: string;
    user_type: 'admin' | 'user';
    created_at: Date;
    updated_at: Date;
}

// Get all users
export const getAllUsersService = async (): Promise<UserResponse[]> => {
    const db = getDbPool();
    const query = 'SELECT user_id, first_name, last_name, email, phone_number, user_type, created_at, updated_at FROM Users';
    const result = await db.request().query(query);
    return result.recordset;
}

// Get user by user_id
export const getUserByIdService = async (user_id: number): Promise<UserResponse | null> => {
    const db = getDbPool();
    const query = 'SELECT user_id, first_name, last_name, email, phone_number, user_type, created_at, updated_at FROM Users WHERE user_id = @user_id';
    const result = await db.request()
        .input('user_id', user_id)
        .query(query);
    return result.recordset[0] || null;
}

// Get user by email (for authentication - includes password)
export const getUserByEmailService = async (email: string): Promise<any> => {
    const db = getDbPool();
    const query = 'SELECT * FROM Users WHERE email = @email';
    const result = await db.request()
        .input('email', email)
        .query(query);
    return result.recordset[0] || null;
}

// Create new user
export const createUserService = async (
    first_name: string, 
    last_name: string, 
    email: string, 
    phone_number: string, 
    password: string, 
    user_type: string = 'user'
): Promise<string> => {
    const db = getDbPool();
    const query = `
        INSERT INTO Users (first_name, last_name, email, phone_number, password, user_type) 
        OUTPUT INSERTED.* 
        VALUES (@first_name, @last_name, @email, @phone_number, @password, @user_type)
    `;
    const result = await db.request()
        .input('first_name', first_name)
        .input('last_name', last_name)
        .input('email', email)
        .input('phone_number', phone_number)
        .input('password', password)
        .input('user_type', user_type)
        .query(query);
    return result.rowsAffected[0] === 1 ? "User created successfully 🎊" : "Failed to create user";
}

// Update user by id
export const updateUserService = async (
    user_id: number, 
    first_name: string, 
    last_name: string, 
    email: string, 
    phone_number: string, 
    password?: string  // Made password optional
): Promise<UserResponse | null> => {
    const db = getDbPool();
    
    // Only update password if provided
    const passwordUpdate = password ? 'password = @password,' : '';
    
    const query = `
        UPDATE Users 
        SET first_name = @first_name, last_name = @last_name, email = @email, 
            phone_number = @phone_number, ${passwordUpdate} updated_at = GETDATE()
        OUTPUT INSERTED.user_id, INSERTED.first_name, INSERTED.last_name, INSERTED.email, 
               INSERTED.phone_number, INSERTED.user_type, INSERTED.created_at, INSERTED.updated_at
        WHERE user_id = @user_id
    `;
    
    const request = db.request()
        .input('user_id', user_id)
        .input('first_name', first_name)
        .input('last_name', last_name)
        .input('email', email)
        .input('phone_number', phone_number);
    
    // Only add password input if provided
    if (password) {
        request.input('password', password);
    }
    
    const result = await request.query(query);
    return result.recordset[0] || null;
}

// Delete user by user_id
export const deleteUserService = async (user_id: number): Promise<string> => {
    const db = getDbPool();
    const query = 'DELETE FROM Users WHERE user_id = @user_id';
    const result = await db.request()
        .input('user_id', user_id)
        .query(query);
    return result.rowsAffected[0] === 1 ? "User deleted successfully 🎊" : "Failed to delete user";
}