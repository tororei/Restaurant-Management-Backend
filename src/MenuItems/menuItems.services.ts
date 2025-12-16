import { getDbPool } from "../db/config.js"

interface MenuItemResponse {
    menu_item_id: number;
    restaurant_id: number;
    category_id: number;
    name: string;
    description: string;
    price: number;
    image_url?: string;
    is_available: boolean;
    created_at: Date;
    restaurant_name?: string;
    category_name?: string;
}

// Get all menu items with restaurant and category details - ONLY IMAGE_URL
export const getAllMenuItemsService = async (): Promise<MenuItemResponse[]> => {
    const db = await getDbPool();
    const query = `
        SELECT 
            mi.menu_item_id,
            mi.restaurant_id,
            mi.category_id,
            mi.name,
            mi.description,
            mi.price,
            mi.image_url,
            mi.is_available,
            mi.created_at,
            r.name as restaurant_name,
            c.name as category_name
        FROM MenuItems mi
        INNER JOIN Restaurants r ON mi.restaurant_id = r.restaurant_id
        INNER JOIN Categories c ON mi.category_id = c.category_id
        ORDER BY r.name, c.name, mi.name
    `;
    const result = await db.request().query(query);
    return result.recordset;
}

// Get categories service - ADD THIS
export const getCategoriesService = async (): Promise<string[]> => {
    const db = await getDbPool();
    const query = `
        SELECT DISTINCT name as category_name
        FROM Categories
        WHERE is_active = 1
        ORDER BY name
    `;
    const result = await db.request().query(query);
    return result.recordset.map(row => row.category_name);
}

// Get menu items by restaurant with category details - ONLY IMAGE_URL
export const getMenuItemsByRestaurantService = async (restaurant_id: number): Promise<MenuItemResponse[]> => {
    const db = await getDbPool();
    const query = `
        SELECT 
            mi.menu_item_id,
            mi.restaurant_id,
            mi.category_id,
            mi.name,
            mi.description,
            mi.price,
            mi.image_url,
            mi.is_available,
            mi.created_at,
            r.name as restaurant_name,
            c.name as category_name
        FROM MenuItems mi
        INNER JOIN Restaurants r ON mi.restaurant_id = r.restaurant_id
        INNER JOIN Categories c ON mi.category_id = c.category_id
        WHERE mi.restaurant_id = @restaurant_id
        ORDER BY c.name, mi.name
    `;
    const result = await db.request()
        .input('restaurant_id', restaurant_id)
        .query(query);
    return result.recordset;
}

// Get menu item by ID with full details - ONLY IMAGE_URL
export const getMenuItemByIdService = async (menu_item_id: number): Promise<MenuItemResponse | null> => {
    const db = await getDbPool();
    const query = `
        SELECT 
            mi.menu_item_id,
            mi.restaurant_id,
            mi.category_id,
            mi.name,
            mi.description,
            mi.price,
            mi.image_url,
            mi.is_available,
            mi.created_at,
            r.name as restaurant_name,
            c.name as category_name
        FROM MenuItems mi
        INNER JOIN Restaurants r ON mi.restaurant_id = r.restaurant_id
        INNER JOIN Categories c ON mi.category_id = c.category_id
        WHERE mi.menu_item_id = @menu_item_id
    `;
    const result = await db.request()
        .input('menu_item_id', menu_item_id)
        .query(query);
    
    return result.recordset[0] || null;
}

// Create new menu item - ONLY IMAGE_URL
export const createMenuItemService = async (
    restaurant_id: number,
    category_id: number,
    name: string,
    description: string,
    price: number,
    image_url?: string
): Promise<{ menu_item_id: number, message: string }> => {
    const db = await getDbPool();
    const query = `
        INSERT INTO MenuItems (restaurant_id, category_id, name, description, price, image_url, is_available)
        OUTPUT INSERTED.menu_item_id
        VALUES (@restaurant_id, @category_id, @name, @description, @price, @image_url, 1)
    `;
    
    const result = await db.request()
        .input('restaurant_id', restaurant_id)
        .input('category_id', category_id)
        .input('name', name)
        .input('description', description)
        .input('price', price)
        .input('image_url', image_url || null)
        .query(query);
    
    return {
        menu_item_id: result.recordset[0].menu_item_id,
        message: "Menu item created successfully"
    };
}

// Update menu item - ONLY IMAGE_URL
export const updateMenuItemService = async (
    menu_item_id: number,
    restaurant_id: number,
    category_id: number,
    name: string,
    description: string,
    price: number,
    image_url?: string,
    is_available?: boolean
): Promise<MenuItemResponse | null> => {
    const db = await getDbPool();
    const query = `
        UPDATE MenuItems 
        SET restaurant_id = @restaurant_id,
            category_id = @category_id,
            name = @name,
            description = @description,
            price = @price,
            image_url = @image_url,
            is_available = @is_available
        WHERE menu_item_id = @menu_item_id;
        
        SELECT 
            mi.menu_item_id,
            mi.restaurant_id,
            mi.category_id,
            mi.name,
            mi.description,
            mi.price,
            mi.image_url,
            mi.is_available,
            mi.created_at,
            r.name as restaurant_name,
            c.name as category_name
        FROM MenuItems mi
        INNER JOIN Restaurants r ON mi.restaurant_id = r.restaurant_id
        INNER JOIN Categories c ON mi.category_id = c.category_id
        WHERE mi.menu_item_id = @menu_item_id
    `;
    
    const result = await db.request()
        .input('menu_item_id', menu_item_id)
        .input('restaurant_id', restaurant_id)
        .input('category_id', category_id)
        .input('name', name)
        .input('description', description)
        .input('price', price)
        .input('image_url', image_url || null)
        .input('is_available', is_available !== undefined ? is_available : true)
        .query(query);
    
    return result.recordset[0] || null;
}

// Update menu item availability - ONLY IMAGE_URL
export const updateMenuItemAvailabilityService = async (
    menu_item_id: number,
    is_available: boolean
): Promise<MenuItemResponse | null> => {
    const db = await getDbPool();
    const query = `
        UPDATE MenuItems 
        SET is_available = @is_available
        WHERE menu_item_id = @menu_item_id;
        
        SELECT 
            mi.menu_item_id,
            mi.restaurant_id,
            mi.category_id,
            mi.name,
            mi.description,
            mi.price,
            mi.image_url,
            mi.is_available,
            mi.created_at,
            r.name as restaurant_name,
            c.name as category_name
        FROM MenuItems mi
        INNER JOIN Restaurants r ON mi.restaurant_id = r.restaurant_id
        INNER JOIN Categories c ON mi.category_id = c.category_id
        WHERE mi.menu_item_id = @menu_item_id
    `;
    
    const result = await db.request()
        .input('menu_item_id', menu_item_id)
        .input('is_available', is_available)
        .query(query);
    
    return result.recordset[0] || null;
}

// Delete menu item
export const deleteMenuItemService = async (menu_item_id: number): Promise<{ message: string }> => {
    const db = await getDbPool();
    const query = `
        DELETE FROM MenuItems 
        WHERE menu_item_id = @menu_item_id
    `;
    
    await db.request()
        .input('menu_item_id', menu_item_id)
        .query(query);
    
    return { message: "Menu item deleted successfully" };
}

// Get menu items by category - ONLY IMAGE_URL
export const getMenuItemsByCategoryService = async (category_id: number): Promise<MenuItemResponse[]> => {
    const db = await getDbPool();
    const query = `
        SELECT 
            mi.menu_item_id,
            mi.restaurant_id,
            mi.category_id,
            mi.name,
            mi.description,
            mi.price,
            mi.image_url,
            mi.is_available,
            mi.created_at,
            r.name as restaurant_name,
            c.name as category_name
        FROM MenuItems mi
        INNER JOIN Restaurants r ON mi.restaurant_id = r.restaurant_id
        INNER JOIN Categories c ON mi.category_id = c.category_id
        WHERE mi.category_id = @category_id
        ORDER BY mi.name
    `;
    const result = await db.request()
        .input('category_id', category_id)
        .query(query);
    return result.recordset;
}

// Search menu items - ONLY IMAGE_URL
export const searchMenuItemsService = async (searchTerm: string): Promise<MenuItemResponse[]> => {
    const db = await getDbPool();
    const query = `
        SELECT 
            mi.menu_item_id,
            mi.restaurant_id,
            mi.category_id,
            mi.name,
            mi.description,
            mi.price,
            mi.image_url,
            mi.is_available,
            mi.created_at,
            r.name as restaurant_name,
            c.name as category_name
        FROM MenuItems mi
        INNER JOIN Restaurants r ON mi.restaurant_id = r.restaurant_id
        INNER JOIN Categories c ON mi.category_id = c.category_id
        WHERE mi.name LIKE '%' + @searchTerm + '%' 
           OR mi.description LIKE '%' + @searchTerm + '%'
           OR c.name LIKE '%' + @searchTerm + '%'
        ORDER BY r.name, c.name, mi.name
    `;
    const result = await db.request()
        .input('searchTerm', searchTerm)
        .query(query);
    return result.recordset;
}