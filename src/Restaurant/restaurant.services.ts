import { getDbPool } from "../db/config.js"

interface RestaurantResponse {
    restaurant_id: number;
    name: string;
    description: string;
    address: string;
    city: string;
    phone_number: string;
    email: string;
    opening_time: string;
    closing_time: string;
    cuisine_type: string;
    is_active: boolean;
    created_at: Date;
}

// Get all restaurants
export const getAllRestaurantsService = async (): Promise<RestaurantResponse[]> => {
    const db = getDbPool();
    const query = 'SELECT restaurant_id, name, description, address, city, phone_number, email, opening_time, closing_time, cuisine_type, is_active, created_at FROM Restaurants';
    const result = await db.request().query(query);
    return result.recordset;
}

// Get restaurant by restaurant_id
export const getRestaurantByIdService = async (restaurant_id: number): Promise<RestaurantResponse | null> => {
    const db = getDbPool();
    const query = 'SELECT restaurant_id, name, description, address, city, phone_number, email, opening_time, closing_time, cuisine_type, is_active, created_at FROM Restaurants WHERE restaurant_id = @restaurant_id';
    const result = await db.request()
        .input('restaurant_id', restaurant_id)
        .query(query);
    return result.recordset[0] || null;
}

// Get restaurant by email
export const getRestaurantByEmailService = async (email: string): Promise<any> => {
    const db = getDbPool();
    const query = 'SELECT * FROM Restaurants WHERE email = @email';
    const result = await db.request()
        .input('email', email)
        .query(query);
    return result.recordset[0] || null;
}

// Create new restaurant
export const createRestaurantService = async (
    name: string, 
    description: string,
    address: string, 
    city: string,
    phone_number: string, 
    email: string, 
    opening_time: string,
    closing_time: string,
    cuisine_type: string,
    is_active: boolean = true
): Promise<string> => {
    const db = getDbPool();
    const query = `
        INSERT INTO Restaurants (name, description, address, city, phone_number, email, opening_time, closing_time, cuisine_type, is_active) 
        OUTPUT INSERTED.* 
        VALUES (@name, @description, @address, @city, @phone_number, @email, @opening_time, @closing_time, @cuisine_type, @is_active)
    `;
    const result = await db.request()
        .input('name', name)
        .input('description', description)
        .input('address', address)
        .input('city', city)
        .input('phone_number', phone_number)
        .input('email', email)
        .input('opening_time', opening_time)
        .input('closing_time', closing_time)
        .input('cuisine_type', cuisine_type)
        .input('is_active', is_active)
        .query(query);
    return result.rowsAffected[0] === 1 ? "Restaurant created successfully 🎊" : "Failed to create restaurant";
}

// Update restaurant by id
export const updateRestaurantService = async (
    restaurant_id: number, 
    name: string, 
    description: string,
    address: string, 
    city: string,
    phone_number: string, 
    email: string, 
    opening_time: string,
    closing_time: string,
    cuisine_type: string,
    is_active?: boolean
): Promise<RestaurantResponse | null> => {
    const db = getDbPool();
    
    const query = `
        UPDATE Restaurants 
        SET name = @name, description = @description, address = @address, city = @city,
            phone_number = @phone_number, email = @email, opening_time = @opening_time, 
            closing_time = @closing_time, cuisine_type = @cuisine_type, is_active = @is_active
        OUTPUT INSERTED.restaurant_id, INSERTED.name, INSERTED.description, INSERTED.address, 
               INSERTED.city, INSERTED.phone_number, INSERTED.email, INSERTED.opening_time, 
               INSERTED.closing_time, INSERTED.cuisine_type, INSERTED.is_active, INSERTED.created_at
        WHERE restaurant_id = @restaurant_id
    `;
    
    const result = await db.request()
        .input('restaurant_id', restaurant_id)
        .input('name', name)
        .input('description', description)
        .input('address', address)
        .input('city', city)
        .input('phone_number', phone_number)
        .input('email', email)
        .input('opening_time', opening_time)
        .input('closing_time', closing_time)
        .input('cuisine_type', cuisine_type)
        .input('is_active', is_active)
        .query(query);
        
    return result.recordset[0] || null;
}

// Delete restaurant by restaurant_id
export const deleteRestaurantService = async (restaurant_id: number): Promise<string> => {
    const db = getDbPool();
    const query = 'DELETE FROM Restaurants WHERE restaurant_id = @restaurant_id';
    const result = await db.request()
        .input('restaurant_id', restaurant_id)
        .query(query);
    return result.rowsAffected[0] === 1 ? "Restaurant deleted successfully 🎊" : "Failed to delete restaurant";
}