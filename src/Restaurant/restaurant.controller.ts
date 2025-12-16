import { type Context } from "hono"
import * as restaurantServices from "../Restaurant/restaurant.services.js"

// Get all restaurants
export const getAllRestaurants = async (c: Context) => {
    try {
        const result = await restaurantServices.getAllRestaurantsService();
        if (result.length === 0) {
            return c.json({ message: 'No restaurants found' }, 404);
        }
        return c.json(result);
    } catch (error: any) {
        console.error('Error fetching restaurants:', error.message);
        return c.json({ error: 'Failed to fetch restaurants' }, 500);
    }
}

// Get restaurant by restaurant_id
export const getRestaurantById = async (c: Context) => {
    const restaurant_id = parseInt(c.req.param('restaurant_id'))
    try {
        const result = await restaurantServices.getRestaurantByIdService(restaurant_id);
        if (result === null) {
            return c.json({ error: 'Restaurant not found' }, 404);
        }
        return c.json(result);
    } catch (error) {
        console.error('Error fetching restaurant:', error);
        return c.json({ error: 'Failed to fetch restaurant' }, 500);
    }
}

// Create new restaurant
export const createRestaurant = async (c: Context) => {
    const body = await c.req.json() as { 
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
    }

    try {
        // Check if restaurant email already exists
        const emailCheck = await restaurantServices.getRestaurantByEmailService(body.email);
        if (emailCheck !== null) {
            return c.json({ error: 'Email already exists' }, 400);
        }

        // Set default is_active if not provided
        const isActive = body.is_active !== undefined ? body.is_active : true;

        // Insert restaurant with all required fields
        const result = await restaurantServices.createRestaurantService(
            body.name, 
            body.description,
            body.address, 
            body.city,
            body.phone_number, 
            body.email, 
            body.opening_time,
            body.closing_time,
            body.cuisine_type,
            isActive
        );
        
        if (result === "Restaurant created successfully 🎊") {
            return c.json({ message: result }, 201);
        }
        return c.json({ error: 'Failed to create restaurant' }, 500);
    } catch (error) {
        console.error('Error creating restaurant:', error);
        return c.json({ error: 'Failed to create restaurant' }, 500);
    }
}

// Update restaurant by restaurant_id
export const updateRestaurant = async (c: Context) => {
    try {
        const restaurant_id = parseInt(c.req.param('restaurant_id'))
        const body = await c.req.json() as {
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
        }

        // Check if restaurant exists
        const checkExists = await restaurantServices.getRestaurantByIdService(restaurant_id);
        if (checkExists === null) {
            return c.json({ error: 'Restaurant not found' }, 404);
        }

        const result = await restaurantServices.updateRestaurantService(
            restaurant_id, 
            body.name, 
            body.description,
            body.address, 
            body.city,
            body.phone_number, 
            body.email, 
            body.opening_time,
            body.closing_time,
            body.cuisine_type,
            body.is_active
        );
        
        if (result === null) {
            return c.json({ error: 'Failed to update restaurant' }, 404);
        }

        return c.json({ message: 'Restaurant updated successfully', updated_restaurant: result }, 200);
    } catch (error) {
        console.error('Error updating restaurant:', error);
        return c.json({ error: 'Failed to update restaurant' }, 500);
    }
}

// Delete restaurant by restaurant_id
export const deleteRestaurant = async (c: Context) => {
    const restaurant_id = parseInt(c.req.param('restaurant_id'))
    try {
        // Check if restaurant exists
        const check = await restaurantServices.getRestaurantByIdService(restaurant_id);
        if (check === null) {
            return c.json({ error: 'Restaurant not found' }, 404);
        }

        // Delete restaurant if exists
        const result = await restaurantServices.deleteRestaurantService(restaurant_id);
        if (result === "Restaurant deleted successfully 🎊") {
            return c.json({ message: result }, 200);
        }
        
        return c.json({ error: 'Failed to delete restaurant' }, 500);
    } catch (error) {
        console.error('Error deleting restaurant:', error);
        return c.json({ error: 'Failed to delete restaurant' }, 500);
    }
}