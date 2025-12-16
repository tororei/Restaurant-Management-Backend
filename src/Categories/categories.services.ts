import { getDbPool } from "../db/config.js"

interface CategoryResponse {
    category_id: number;
    restaurant_id: number;
    name: string;
    description: string;
    is_active: boolean;
    created_at: Date;
}

// Get all categories
export const getAllCategoriesService = async (): Promise<CategoryResponse[]> => {
    const db = getDbPool();
    const query = 'SELECT category_id, restaurant_id, name, description, is_active, created_at FROM Categories';
    const result = await db.request().query(query);
    return result.recordset;
}

// Get category by category_id
export const getCategoryByIdService = async (category_id: number): Promise<CategoryResponse | null> => {
    const db = getDbPool();
    const query = 'SELECT category_id, restaurant_id, name, description, is_active, created_at FROM Categories WHERE category_id = @category_id';
    const result = await db.request()
        .input('category_id', category_id)
        .query(query);
    return result.recordset[0] || null;
}

// Get categories by restaurant_id
export const getCategoriesByRestaurantService = async (restaurant_id: number): Promise<CategoryResponse[]> => {
    const db = getDbPool();
    const query = 'SELECT category_id, restaurant_id, name, description, is_active, created_at FROM Categories WHERE restaurant_id = @restaurant_id';
    const result = await db.request()
        .input('restaurant_id', restaurant_id)
        .query(query);
    return result.recordset;
}

// Create new category
export const createCategoryService = async (
    restaurant_id: number,
    name: string, 
    description: string,
    is_active: boolean = true
): Promise<string> => {
    const db = getDbPool();
    const query = `
        INSERT INTO Categories (restaurant_id, name, description, is_active) 
        OUTPUT INSERTED.* 
        VALUES (@restaurant_id, @name, @description, @is_active)
    `;
    const result = await db.request()
        .input('restaurant_id', restaurant_id)
        .input('name', name)
        .input('description', description)
        .input('is_active', is_active)
        .query(query);
    return result.rowsAffected[0] === 1 ? "Category created successfully 🎊" : "Failed to create category";
}

// Update category by id
export const updateCategoryService = async (
    category_id: number, 
    restaurant_id: number,
    name: string, 
    description: string,
    is_active?: boolean
): Promise<CategoryResponse | null> => {
    const db = getDbPool();
    
    const query = `
        UPDATE Categories 
        SET restaurant_id = @restaurant_id, name = @name, description = @description, is_active = @is_active
        OUTPUT INSERTED.category_id, INSERTED.restaurant_id, INSERTED.name, INSERTED.description, INSERTED.is_active, INSERTED.created_at
        WHERE category_id = @category_id
    `;
    
    const result = await db.request()
        .input('category_id', category_id)
        .input('restaurant_id', restaurant_id)
        .input('name', name)
        .input('description', description)
        .input('is_active', is_active)
        .query(query);
        
    return result.recordset[0] || null;
}

// Delete category by category_id
export const deleteCategoryService = async (category_id: number): Promise<string> => {
    const db = getDbPool();
    const query = 'DELETE FROM Categories WHERE category_id = @category_id';
    const result = await db.request()
        .input('category_id', category_id)
        .query(query);
    return result.rowsAffected[0] === 1 ? "Category deleted successfully 🎊" : "Failed to delete category";
}