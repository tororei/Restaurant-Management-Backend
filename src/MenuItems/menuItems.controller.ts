import { type Context } from "hono"
import * as menuItemServices from "../MenuItems/menuItems.services.js"

// Helper function for safe error messages
const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

// Get all menu items - FIXED
export const getAllMenuItems = async (c: Context) => {
    try {
        const result = await menuItemServices.getAllMenuItemsService();
        
        if (result.length === 0) {
            return c.json({ 
                success: true,
                data: [],
                message: 'No menu items found' 
            }, 200);
        }
        
        return c.json({
            success: true,
            data: result,
            message: 'Menu items fetched successfully'
        }, 200);
        
    } catch (error: unknown) {
        console.error('Error fetching menu items:', error);
        return c.json({ 
            success: false,
            error: 'Failed to fetch menu items',
            details: getErrorMessage(error)
        }, 500);
    }
}

// Get categories - ADD THIS CONTROLLER
export const getCategories = async (c: Context) => {
    try {
        const result = await menuItemServices.getCategoriesService();
        
        if (result.length === 0) {
            return c.json({ 
                success: true,
                data: [],
                message: 'No categories found' 
            }, 200);
        }
        
        return c.json({
            success: true,
            data: result,
            message: 'Categories fetched successfully'
        }, 200);
        
    } catch (error: unknown) {
        console.error('Error fetching categories:', error);
        return c.json({ 
            success: false,
            error: 'Failed to fetch categories',
            details: getErrorMessage(error)
        }, 500);
    }
}

// Get menu item by menu_item_id - FIXED
export const getMenuItemById = async (c: Context) => {
    const menu_item_id = parseInt(c.req.param('menu_item_id'))
    
    if (isNaN(menu_item_id)) {
        return c.json({ 
            success: false,
            error: 'Invalid menu item ID' 
        }, 400);
    }
    
    try {
        const result = await menuItemServices.getMenuItemByIdService(menu_item_id);
        if (result === null) {
            return c.json({ 
                success: false,
                error: 'Menu item not found' 
            }, 404);
        }
        return c.json({
            success: true,
            data: result,
            message: 'Menu item fetched successfully'
        }, 200);
    } catch (error: unknown) {
        console.error('Error fetching menu item:', error);
        return c.json({ 
            success: false,
            error: 'Failed to fetch menu item',
            details: getErrorMessage(error)
        }, 500);
    }
}

// Get menu items by restaurant_id - FIXED
export const getMenuItemsByRestaurant = async (c: Context) => {
    const restaurant_id = parseInt(c.req.param('restaurant_id'))
    
    if (isNaN(restaurant_id)) {
        return c.json({ 
            success: false,
            error: 'Invalid restaurant ID' 
        }, 400);
    }
    
    try {
        const result = await menuItemServices.getMenuItemsByRestaurantService(restaurant_id);
        if (result.length === 0) {
            return c.json({ 
                success: true,
                data: [],
                message: 'No menu items found for this restaurant' 
            }, 200);
        }
        return c.json({
            success: true,
            data: result,
            message: 'Restaurant menu items fetched successfully'
        }, 200);
    } catch (error: unknown) {
        console.error('Error fetching restaurant menu items:', error);
        return c.json({ 
            success: false,
            error: 'Failed to fetch restaurant menu items',
            details: getErrorMessage(error)
        }, 500);
    }
}

// Get menu items by category_id - FIXED
export const getMenuItemsByCategory = async (c: Context) => {
    const category_id = parseInt(c.req.param('category_id'))
    
    if (isNaN(category_id)) {
        return c.json({ 
            success: false,
            error: 'Invalid category ID' 
        }, 400);
    }
    
    try {
        const result = await menuItemServices.getMenuItemsByCategoryService(category_id);
        if (result.length === 0) {
            return c.json({ 
                success: true,
                data: [],
                message: 'No menu items found for this category' 
            }, 200);
        }
        return c.json({
            success: true,
            data: result,
            message: 'Category menu items fetched successfully'
        }, 200);
    } catch (error: unknown) {
        console.error('Error fetching category menu items:', error);
        return c.json({ 
            success: false,
            error: 'Failed to fetch category menu items',
            details: getErrorMessage(error)
        }, 500);
    }
}

// Create new menu item - FIXED WITH IMAGE_URL
export const createMenuItem = async (c: Context) => {
    try {
        const body = await c.req.json() as { 
            restaurant_id: number,
            category_id: number,
            name: string,
            description: string,
            price: number,
            image_url?: string
        }

        // Validate required fields
        if (!body.restaurant_id || !body.category_id || !body.name || !body.description || body.price === undefined) {
            return c.json({ 
                success: false,
                error: 'Missing required fields: restaurant_id, category_id, name, description, price' 
            }, 400);
        }

        // Insert menu item with image_url
        const result = await menuItemServices.createMenuItemService(
            body.restaurant_id,
            body.category_id,
            body.name,
            body.description,
            body.price,
            body.image_url
        );
        
        return c.json({ 
            success: true,
            message: result.message,
            data: { menu_item_id: result.menu_item_id }
        }, 201);
    } catch (error: unknown) {
        console.error('Error creating menu item:', error);
        return c.json({ 
            success: false,
            error: 'Failed to create menu item',
            details: getErrorMessage(error)
        }, 500);
    }
}

// Update menu item by menu_item_id - FIXED WITH IMAGE_URL
export const updateMenuItem = async (c: Context) => {
    try {
        const menu_item_id = parseInt(c.req.param('menu_item_id'))
        
        if (isNaN(menu_item_id)) {
            return c.json({ 
                success: false,
                error: 'Invalid menu item ID' 
            }, 400);
        }
        
        const body = await c.req.json() as {
            restaurant_id: number,
            category_id: number,
            name: string,
            description: string,
            price: number,
            image_url?: string,
            is_available?: boolean
        }

        // Validate required fields
        if (!body.restaurant_id || !body.category_id || !body.name || !body.description || body.price === undefined) {
            return c.json({ 
                success: false,
                error: 'Missing required fields: restaurant_id, category_id, name, description, price' 
            }, 400);
        }

        // Check if menu item exists
        const checkExists = await menuItemServices.getMenuItemByIdService(menu_item_id);
        if (checkExists === null) {
            return c.json({ 
                success: false,
                error: 'Menu item not found' 
            }, 404);
        }

        // Update menu item with image_url
        const result = await menuItemServices.updateMenuItemService(
            menu_item_id, 
            body.restaurant_id,
            body.category_id,
            body.name,
            body.description,
            body.price,
            body.image_url,
            body.is_available
        );
        
        if (result === null) {
            return c.json({ 
                success: false,
                error: 'Failed to update menu item' 
            }, 500);
        }

        return c.json({ 
            success: true,
            message: 'Menu item updated successfully', 
            data: result 
        }, 200);
    } catch (error: unknown) {
        console.error('Error updating menu item:', error);
        return c.json({ 
            success: false,
            error: 'Failed to update menu item',
            details: getErrorMessage(error)
        }, 500);
    }
}

// Update menu item availability only - FIXED
export const updateMenuItemAvailability = async (c: Context) => {
    try {
        const menu_item_id = parseInt(c.req.param('menu_item_id'))
        
        if (isNaN(menu_item_id)) {
            return c.json({ 
                success: false,
                error: 'Invalid menu item ID' 
            }, 400);
        }
        
        const body = await c.req.json() as {
            is_available: boolean
        }

        // Check if menu item exists
        const checkExists = await menuItemServices.getMenuItemByIdService(menu_item_id);
        if (checkExists === null) {
            return c.json({ 
                success: false,
                error: 'Menu item not found' 
            }, 404);
        }

        const result = await menuItemServices.updateMenuItemAvailabilityService(
            menu_item_id, 
            body.is_available
        );
        
        if (result === null) {
            return c.json({ 
                success: false,
                error: 'Failed to update menu item availability' 
            }, 500);
        }

        return c.json({ 
            success: true,
            message: 'Menu item availability updated successfully', 
            data: result 
        }, 200);
    } catch (error: unknown) {
        console.error('Error updating menu item availability:', error);
        return c.json({ 
            success: false,
            error: 'Failed to update menu item availability',
            details: getErrorMessage(error)
        }, 500);
    }
}

// Delete menu item by menu_item_id - FIXED
export const deleteMenuItem = async (c: Context) => {
    const menu_item_id = parseInt(c.req.param('menu_item_id'))
    
    if (isNaN(menu_item_id)) {
        return c.json({ 
            success: false,
            error: 'Invalid menu item ID' 
        }, 400);
    }
    
    try {
        // Check if menu item exists
        const check = await menuItemServices.getMenuItemByIdService(menu_item_id);
        if (check === null) {
            return c.json({ 
                success: false,
                error: 'Menu item not found' 
            }, 404);
        }

        // Delete menu item
        const result = await menuItemServices.deleteMenuItemService(menu_item_id);
        
        return c.json({ 
            success: true,
            message: result.message 
        }, 200);
    } catch (error: unknown) {
        console.error('Error deleting menu item:', error);
        return c.json({ 
            success: false,
            error: 'Failed to delete menu item',
            details: getErrorMessage(error)
        }, 500);
    }
}