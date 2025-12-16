import { Hono } from 'hono'
import * as orderItemControllers from './orderItems.controller.js'

const orderItemRoutes = new Hono()

// Get all order items
orderItemRoutes.get('/order-items', orderItemControllers.getAllOrderItems)

// Get order item by order_item_id
orderItemRoutes.get('/order-items/:order_item_id', orderItemControllers.getOrderItemById)

// Get order items by order_id
orderItemRoutes.get('/orders/:order_id/order-items', orderItemControllers.getOrderItemsByOrder)

// Create a new order item
orderItemRoutes.post('/order-items', orderItemControllers.createOrderItem)

// Update order item by order_item_id
orderItemRoutes.put('/order-items/:order_item_id', orderItemControllers.updateOrderItem)

// Delete order item by order_item_id
orderItemRoutes.delete('/order-items/:order_item_id', orderItemControllers.deleteOrderItem)

export default orderItemRoutes