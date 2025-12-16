import { type Context } from "hono";
import * as orderServices from "./orders.services.js";

// Utility function for safe integer parsing
const parseIntSafe = (value: string | undefined, defaultValue = 0): number => {
  const parsed = parseInt(value ?? "", 10);
  return isNaN(parsed) ? defaultValue : parsed;
};

// Helper function to safely get error message
const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
};

// Get all orders
export const getAllOrders = async (c: Context) => {
  try {
    const result = await orderServices.getAllOrdersService();
    if (!result || result.length === 0) {
      return c.json({ message: "No orders found" }, 404);
    }
    return c.json(result, 200);
  } catch (error) {
    console.error("Error fetching orders:", error);
    return c.json({ error: "Failed to fetch orders" }, 500);
  }
};

// Get order by order_id
export const getOrderById = async (c: Context) => {
  const order_id = parseIntSafe(c.req.param("order_id"));
  if (!order_id) return c.json({ error: "Invalid order ID" }, 400);

  try {
    const result = await orderServices.getOrderByIdService(order_id);
    if (!result) return c.json({ error: "Order not found" }, 404);

    return c.json(result, 200);
  } catch (error) {
    console.error("Error fetching order:", error);
    return c.json({ error: "Failed to fetch order" }, 500);
  }
};

// Get orders by restaurant_id
export const getOrdersByRestaurant = async (c: Context) => {
  const restaurant_id = parseIntSafe(c.req.param("restaurant_id"));
  if (!restaurant_id) return c.json({ error: "Invalid restaurant ID" }, 400);

  try {
    const result = await orderServices.getOrdersByRestaurantService(restaurant_id);
    if (!result || result.length === 0) {
      return c.json({ message: "No orders found for this restaurant" }, 404);
    }
    return c.json(result, 200);
  } catch (error) {
    console.error("Error fetching restaurant orders:", error);
    return c.json({ error: "Failed to fetch restaurant orders" }, 500);
  }
};

// Get orders by customer email (via query parameter)
export const getOrdersByCustomer = async (c: Context) => {
  const email = c.req.query("email");
  console.log('🔍 Fetching orders for email:', email);
  
  if (!email) return c.json({ error: "Email query parameter is required" }, 400);

  try {
    const result = await orderServices.getOrdersByCustomerService(email);
    console.log('📦 Orders found:', result?.length || 0);
    
    if (!result || result.length === 0) {
      return c.json({ message: "No orders found for this customer" }, 404);
    }
    return c.json(result, 200);
  } catch (error) {
    console.error("❌ Error fetching customer orders:", error);
    return c.json({ 
      error: "Failed to fetch customer orders",
      details: getErrorMessage(error)
    }, 500);
  }
};

// Get orders by customer ID
export const getOrdersByCustomerId = async (c: Context) => {
  const customer_id = parseIntSafe(c.req.param("customer_id"));
  
  console.log('🔍 [CONTROLLER] Fetching orders for customer ID:', customer_id);
  
  if (!customer_id) {
    console.log('❌ [CONTROLLER ERROR] Invalid customer ID');
    return c.json({ error: "Invalid customer ID" }, 400);
  }

  try {
    console.log('🚀 [CONTROLLER] Calling service with customer ID:', customer_id);
    const result = await orderServices.getOrdersByCustomerIdService(customer_id);
    console.log('📦 [CONTROLLER] Service returned:', result?.length || 0, 'orders');
    
    if (!result || result.length === 0) {
      console.log('ℹ️ [CONTROLLER] No orders found for customer ID:', customer_id);
      return c.json({ 
        message: "No orders found for this customer",
        customer_id: customer_id
      }, 404);
    }
    
    console.log('✅ [CONTROLLER SUCCESS] Returning', result.length, 'orders');
    return c.json(result, 200);
  } catch (error) {
    console.error("❌ [CONTROLLER ERROR] Failed to fetch customer orders:", error);
    return c.json({ 
      error: "Failed to fetch customer orders",
      details: getErrorMessage(error)
    }, 500);
  }
};

// Create new order
export const createOrder = async (c: Context) => {
  try {
    const body = await c.req.json() as {
      restaurant_id: number;
      customer_id: number;
      order_type: string;
      total_amount: number;
      items?: Array<{
        menu_item_id: number;
        quantity: number;
        unit_price: number;
        name?: string;
      }>;
    };

    console.log('📝 Creating order with data:', body);

    const { restaurant_id, customer_id, order_type, total_amount, items = [] } = body;

    if (!restaurant_id || !customer_id || !order_type || total_amount === undefined) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    const result = await orderServices.createOrderService(
      restaurant_id,
      customer_id,
      order_type,
      total_amount,
      items
    );

    console.log('✅ Order created successfully, ID:', result.order_id);
    return c.json({ 
      message: result.message,
      order_id: result.order_id,
      success: true
    }, 201);

  } catch (error) {
    console.error("❌ Error creating order:", error);
    return c.json({ 
      error: "Failed to create order",
      details: getErrorMessage(error)
    }, 500);
  }
};

// Update order by order_id
export const updateOrder = async (c: Context) => {
  const order_id = parseIntSafe(c.req.param("order_id"));
  if (!order_id) return c.json({ error: "Invalid order ID" }, 400);

  try {
    const body = await c.req.json() as {
      restaurant_id: number;
      customer_id: number;
      order_type: string;
      status: string;
      total_amount: number;
    };

    const existing = await orderServices.getOrderByIdService(order_id);
    if (!existing) return c.json({ error: "Order not found" }, 404);

    const result = await orderServices.updateOrderService(
      order_id,
      body.restaurant_id,
      body.customer_id,
      body.order_type,
      body.status,
      body.total_amount
    );

    if (!result) return c.json({ error: "Failed to update order" }, 500);

    return c.json({ message: "Order updated successfully", updated_order: result }, 200);
  } catch (error) {
    console.error("Error updating order:", error);
    return c.json({ 
      error: "Failed to update order",
      details: getErrorMessage(error)
    }, 500);
  }
};

// Update order status only
export const updateOrderStatus = async (c: Context) => {
  const order_id = parseIntSafe(c.req.param("order_id"));
  if (!order_id) return c.json({ error: "Invalid order ID" }, 400);

  try {
    const body = await c.req.json() as { status: string };
    if (!body.status) return c.json({ error: "Status is required" }, 400);

    const existing = await orderServices.getOrderByIdService(order_id);
    if (!existing) return c.json({ error: "Order not found" }, 404);

    const result = await orderServices.updateOrderStatusService(order_id, body.status);
    if (!result) return c.json({ error: "Failed to update order status" }, 500);

    return c.json({ message: "Order status updated successfully", updated_order: result }, 200);
  } catch (error) {
    console.error("Error updating order status:", error);
    return c.json({ 
      error: "Failed to update order status",
      details: getErrorMessage(error)
    }, 500);
  }
};

// Delete order by order_id
export const deleteOrder = async (c: Context) => {
  const order_id = parseIntSafe(c.req.param("order_id"));
  if (!order_id) return c.json({ error: "Invalid order ID" }, 400);

  try {
    const existing = await orderServices.getOrderByIdService(order_id);
    if (!existing) return c.json({ error: "Order not found" }, 404);

    const result = await orderServices.deleteOrderService(order_id);
    return c.json({ message: result }, 200);

  } catch (error) {
    console.error("Error deleting order:", error);
    return c.json({ 
      error: "Failed to delete order",
      details: getErrorMessage(error)
    }, 500);
  }
};