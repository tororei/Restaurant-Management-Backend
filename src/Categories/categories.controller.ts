import { type Context } from "hono"
import * as categoryServices from "../Categories/categories.services.js"

// Get all categories
export const getAllCategories = async (c: Context) => {
    try {
        const result = await categoryServices.getAllCategoriesService();
        if (result.length === 0) {
            return c.json({ message: 'No categories found' }, 404);
        }
        return c.json(result);
    } catch (error: any) {
        console.error('Error fetching categories:', error.message);
        return c.json({ error: 'Failed to fetch categories' }, 500);
    }
}

// Get category by category_id
export const getCategoryById = async (c: Context) => {
    const category_id = parseInt(c.req.param('category_id'))
    try {
        const result = await categoryServices.getCategoryByIdService(category_id);
        if (result === null) {
            return c.json({ error: 'Category not found' }, 404);
        }
        return c.json(result);
    } catch (error) {
        console.error('Error fetching category:', error);
        return c.json({ error: 'Failed to fetch category' }, 500);
    }
}

// Get categories by restaurant_id
export const getCategoriesByRestaurant = async (c: Context) => {
    const restaurant_id = parseInt(c.req.param('restaurant_id'))
    try {
        const result = await categoryServices.getCategoriesByRestaurantService(restaurant_id);
        if (result.length === 0) {
            return c.json({ message: 'No categories found for this restaurant' }, 404);
        }
        return c.json(result);
    } catch (error) {
        console.error('Error fetching restaurant categories:', error);
        return c.json({ error: 'Failed to fetch restaurant categories' }, 500);
    }
}

// Create new category
export const createCategory = async (c: Context) => {
    const body = await c.req.json() as { 
        restaurant_id: number,
        name: string, 
        description: string,
        is_active?: boolean
    }

    try {
        // Set default is_active if not provided
        const isActive = body.is_active !== undefined ? body.is_active : true;

        // Insert category with all required fields
        const result = await categoryServices.createCategoryService(
            body.restaurant_id,
            body.name, 
            body.description,
            isActive
        );
        
        if (result === "Category created successfully 🎊") {
            return c.json({ message: result }, 201);
        }
        return c.json({ error: 'Failed to create category' }, 500);
    } catch (error) {
        console.error('Error creating category:', error);
        return c.json({ error: 'Failed to create category' }, 500);
    }
}

// Update category by category_id
export const updateCategory = async (c: Context) => {
    try {
        const category_id = parseInt(c.req.param('category_id'))
        const body = await c.req.json() as {
            restaurant_id: number,
            name: string, 
            description: string,
            is_active?: boolean
        }

        // Check if category exists
        const checkExists = await categoryServices.getCategoryByIdService(category_id);
        if (checkExists === null) {
            return c.json({ error: 'Category not found' }, 404);
        }

        const result = await categoryServices.updateCategoryService(
            category_id, 
            body.restaurant_id,
            body.name, 
            body.description,
            body.is_active
        );
        
        if (result === null) {
            return c.json({ error: 'Failed to update category' }, 404);
        }

        return c.json({ message: 'Category updated successfully', updated_category: result }, 200);
    } catch (error) {
        console.error('Error updating category:', error);
        return c.json({ error: 'Failed to update category' }, 500);
    }
}

// Delete category by category_id
export const deleteCategory = async (c: Context) => {
    const category_id = parseInt(c.req.param('category_id'))
    try {
        // Check if category exists
        const check = await categoryServices.getCategoryByIdService(category_id);
        if (check === null) {
            return c.json({ error: 'Category not found' }, 404);
        }

        // Delete category if exists
        const result = await categoryServices.deleteCategoryService(category_id);
        if (result === "Category deleted successfully 🎊") {
            return c.json({ message: result }, 200);
        }
        
        return c.json({ error: 'Failed to delete category' }, 500);
    } catch (error) {
        console.error('Error deleting category:', error);
        return c.json({ error: 'Failed to delete category' }, 500);
    }
}