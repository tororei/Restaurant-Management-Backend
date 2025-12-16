import { getDbPool } from "../db/config.js"

interface OrderItemResponse {
    order_item_id: number;
    order_id: number;
    menu_item_id: number;
    quantity: number;
    unit_price: number;
    total_price: number;
    created_at: Date;
    // Joined fields
    menu_item_name?: string;
    menu_item_description?: string;
    order_status?: string;
    restaurant_name?: string;
}

// Get all order items with menu item details
export const getAllOrderItemsService = async (): Promise<OrderItemResponse[]> => {
    const db = getDbPool();
    const query = `
        SELECT 
            oi.order_item_id,
            oi.order_id,
            oi.menu_item_id,
            oi.quantity,
            oi.unit_price,
            oi.total_price,
            oi.created_at,
            mi.name as menu_item_name,
            mi.description as menu_item_description,
            o.status as order_status,
            r.name as restaurant_name
        FROM OrderItems oi
        INNER JOIN MenuItems mi ON oi.menu_item_id = mi.menu_item_id
        INNER JOIN Orders o ON oi.order_id = o.order_id
        INNER JOIN Restaurants r ON o.restaurant_id = r.restaurant_id
        ORDER BY oi.created_at DESC
    `;
    const result = await db.request().query(query);
    return result.recordset;
}

// Get order items by order_id with menu details
export const getOrderItemsByOrderService = async (order_id: number): Promise<OrderItemResponse[]> => {
    const db = getDbPool();
    const query = `
        SELECT 
            oi.order_item_id,
            oi.order_id,
            oi.menu_item_id,
            oi.quantity,
            oi.unit_price,
            oi.total_price,
            oi.created_at,
            mi.name as menu_item_name,
            mi.description as menu_item_description,
            mi.price as menu_original_price
        FROM OrderItems oi
        INNER JOIN MenuItems mi ON oi.menu_item_id = mi.menu_item_id
        WHERE oi.order_id = @order_id
        ORDER BY oi.created_at
    `;
    const result = await db.request()
        .input('order_id', order_id)
        .query(query);
    return result.recordset;
}