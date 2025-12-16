import { Hono } from 'hono'
import * as categoryControllers from './categories.controller.js'

const categoryRoutes = new Hono()

// Get all categories
categoryRoutes.get('/categories', categoryControllers.getAllCategories)

// Get category by category_id
categoryRoutes.get('/categories/:category_id', categoryControllers.getCategoryById)

// Get categories by restaurant_id
categoryRoutes.get('/restaurants/:restaurant_id/categories', categoryControllers.getCategoriesByRestaurant)

// Create a new category
categoryRoutes.post('/categories', categoryControllers.createCategory)

// Update category by category_id
categoryRoutes.put('/categories/:category_id', categoryControllers.updateCategory)

// Delete category by category_id
categoryRoutes.delete('/categories/:category_id', categoryControllers.deleteCategory)

export default categoryRoutes