import { Hono } from 'hono'
import * as menuItemControllers from './menuItems.controller.js'

const menuItemRoutes = new Hono()

// Get all menu items
menuItemRoutes.get('/', menuItemControllers.getAllMenuItems)

menuItemRoutes.get('/categories', menuItemControllers.getCategories)

// Get menu item by menu_item_id
menuItemRoutes.get('/:menu_item_id', menuItemControllers.getMenuItemById)

// Get menu items by restaurant_id
menuItemRoutes.get('/restaurant/:restaurant_id', menuItemControllers.getMenuItemsByRestaurant)

// Get menu items by category_id
menuItemRoutes.get('/category/:category_id', menuItemControllers.getMenuItemsByCategory)

// Create a new menu item
menuItemRoutes.post('/', menuItemControllers.createMenuItem)

// Update menu item by menu_item_id
menuItemRoutes.put('/:menu_item_id', menuItemControllers.updateMenuItem)

// Update menu item availability only
menuItemRoutes.patch('/:menu_item_id/availability', menuItemControllers.updateMenuItemAvailability)

// Delete menu item by menu_item_id
menuItemRoutes.delete('/:menu_item_id', menuItemControllers.deleteMenuItem)

export default menuItemRoutes
