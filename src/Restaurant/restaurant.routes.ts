import { Hono } from 'hono'
import * as restaurantControllers from './restaurant.controller.js'

const restaurantRoutes = new Hono()

// Get all restaurants
restaurantRoutes.get('/restaurants', restaurantControllers.getAllRestaurants)

// Get restaurant by restaurant_id
restaurantRoutes.get('/restaurants/:restaurant_id', restaurantControllers.getRestaurantById)

// Create a new restaurant
restaurantRoutes.post('/restaurants', restaurantControllers.createRestaurant)

// Update restaurant by restaurant_id
restaurantRoutes.put('/restaurants/:restaurant_id', restaurantControllers.updateRestaurant)

// Delete restaurant by restaurant_id
restaurantRoutes.delete('/restaurants/:restaurant_id', restaurantControllers.deleteRestaurant)

export default restaurantRoutes