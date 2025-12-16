import { type Context } from "hono"
import * as orderItemServices from "../OrderItems/orderItems.services.js"

// Get all order items
export const getAllOrderItems = async (c: Context) => {
    try {
        const result = await orderItemServices.getAllOrderItemsService();
        if (result.length === 0) {
            return c.json({ message: 'No order items found' }, 404);
        }
        return c.json(result);
    } catch (error: any) {
        console.error('Error fetching order items:', error.message);
        return c.json({ error: 'Failed to fetch order items' }, 500);
    }
}

// Get order item by order_item_id
export const getOrderItemById = async (c: Context) => {
    const order_item_id = parseInt(c.req.param('order_item_id'))
    try {
        const result = await orderItemServices.getOrderItemByIdService(order_item_id);
        if (result === null) {
            return c.json({ error: 'Order item not found' }, 404);
        }
        return c.json(result);
    } catch (error) {
        console.error('Error fetching order item:', error);
        return c.json({ error: 'Failed to fetch order item' }, 500);
    }
}

// Get order items by order_id
export const getOrderItemsByOrder = async (c: Context) => {
    const order_id = parseInt(c.req.param('order_id'))
    try {
        const result = await orderItemServices.getOrderItemsByOrderService(order_id);
        if (result.length === 0) {
            return c.json({ message: 'No order items found for this order' }, 404);
        }
        return c.json(result);
    } catch (error) {
        console.error('Error fetching order items:', error);
        return c.json({ error: 'Failed to fetch order items' }, 500);
    }
}

// Create new order item
export const createOrderItem = async (c: Context) => {
    const body = await c.req.json() as { 
        order_id: number,
        menu_item_id: number,
        quantity: number,
        unit_price: number,
        total_price: number
    }

    try {
        // Insert order item with all required fields
        const result = await orderItemServices.createOrderItemService(
            body.order_id,
            body.menu_item_id,
            body.quantity,
            body.unit_price,
            body.total_price
        );
        
        if (result === "Order item created successfully 🎊") {
            return c.json({ message: result }, 201);
        }
        return c.json({ error: 'Failed to create order item' }, 500);
    } catch (error) {
        console.error('Error creating order item:', error);
        return c.json({ error: 'Failed to create order item' }, 500);
    }
}

// Update order item by order_item_id
export const updateOrderItem = async (c: Context) => {
    try {
        const order_item_id = parseInt(c.req.param('order_item_id'))
        const body = await c.req.json() as {
            order_id: number,
            menu_item_id: number,
            quantity: number,
            unit_price: number,
            total_price: number
        }

        // Check if order item exists
        const checkExists = await orderItemServices.getOrderItemByIdService(order_item_id);
        if (checkExists === null) {
            return c.json({ error: 'Order item not found' }, 404);
        }

        const result = await orderItemServices.updateOrderItemService(
            order_item_id, 
            body.order_id,
            body.menu_item_id,
            body.quantity,
            body.unit_price,
            body.total_price
        );
        
        if (result === null) {
            return c.json({ error: 'Failed to update order item' }, 404);
        }

        return c.json({ message: 'Order item updated successfully', updated_order_item: result }, 200);
    } catch (error) {
        console.error('Error updating order item:', error);
        return c.json({ error: 'Failed to update order item' }, 500);
    }
}

// Delete order item by order_item_id
export const deleteOrderItem = async (c: Context) => {
    const order_item_id = parseInt(c.req.param('order_item_id'))
    try {
        // Check if order item exists
        const check = await orderItemServices.getOrderItemByIdService(order_item_id);
        if (check === null) {
            return c.json({ error: 'Order item not found' }, 404);
        }

        // Delete order item if exists
        const result = await orderItemServices.deleteOrderItemService(order_item_id);
        if (result === "Order item deleted successfully 🎊") {
            return c.json({ message: result }, 200);
        }
        
        return c.json({ error: 'Failed to delete order item' }, 500);
    } catch (error) {
        console.error('Error deleting order item:', error);
        return c.json({ error: 'Failed to delete order item' }, 500);
    }
}