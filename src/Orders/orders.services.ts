// orders.services.js - COMPLETE UPDATED VERSION WITH PHONE NUMBERS
import { getDbPool } from "../db/config.js";
import sql from 'mssql';

export interface OrderItemDetails {
  order_item_id: number;
  menu_item_id: number;
  quantity: number;
  unit_price: number;
  total_price: number;
  menu_item_name?: string;
  menu_item_description?: string;
}

export interface OrderResponse {
  order_id: number;
  restaurant_id: number;
  customer_id: number;
  order_type: string;
  status: 'pending' | 'confirmed' | 'fulfilled';
  total_amount: number;
  created_at: Date;
  restaurant_name?: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  order_items?: OrderItemDetails[];
}

export interface CreateOrderItem {
  menu_item_id: number;
  quantity: number;
  unit_price: number;
  name?: string;
}

// Get all orders
export const getAllOrdersService = async (): Promise<OrderResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT 
      o.order_id,
      o.restaurant_id,
      o.customer_id,
      o.order_type,
      o.status,
      o.total_amount,
      o.created_at,
      r.name as restaurant_name,
      u.first_name + ' ' + u.last_name as customer_name,
      u.email as customer_email,
      u.phone_number as customer_phone
    FROM Orders o
    INNER JOIN Restaurants r ON o.restaurant_id = r.restaurant_id
    INNER JOIN Users u ON o.customer_id = u.user_id
    ORDER BY o.created_at DESC
  `;
  const result = await db.request().query(query);
  return result.recordset;
};

// Get order by ID with items
export const getOrderByIdService = async (order_id: number): Promise<OrderResponse | null> => {
  const db = await getDbPool();
  const orderQuery = `
    SELECT 
      o.order_id,
      o.restaurant_id,
      o.customer_id,
      o.order_type,
      o.status,
      o.total_amount,
      o.created_at,
      r.name as restaurant_name,
      u.first_name + ' ' + u.last_name as customer_name,
      u.email as customer_email,
      u.phone_number as customer_phone
    FROM Orders o
    INNER JOIN Restaurants r ON o.restaurant_id = r.restaurant_id
    INNER JOIN Users u ON o.customer_id = u.user_id
    WHERE o.order_id = @order_id
  `;
  const orderResult = await db.request()
    .input('order_id', sql.Int, order_id)
    .query(orderQuery);

  if (!orderResult.recordset[0]) return null;
  const order = orderResult.recordset[0];

  // Get order items
  const itemsQuery = `
    SELECT 
      oi.order_item_id,
      oi.menu_item_id,
      oi.quantity,
      oi.unit_price,
      oi.total_price,
      mi.name as menu_item_name,
      mi.description as menu_item_description
    FROM OrderItems oi
    INNER JOIN MenuItems mi ON oi.menu_item_id = mi.menu_item_id
    WHERE oi.order_id = @order_id
  `;
  const itemsResult = await db.request()
    .input('order_id', sql.Int, order_id)
    .query(itemsQuery);

  order.order_items = itemsResult.recordset;
  return order;
};

// Get orders by restaurant ID
export const getOrdersByRestaurantService = async (restaurant_id: number): Promise<OrderResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT 
      o.order_id,
      o.restaurant_id,
      o.customer_id,
      o.order_type,
      o.status,
      o.total_amount,
      o.created_at,
      r.name as restaurant_name,
      u.first_name + ' ' + u.last_name as customer_name,
      u.email as customer_email,
      u.phone_number as customer_phone
    FROM Orders o
    INNER JOIN Restaurants r ON o.restaurant_id = r.restaurant_id
    INNER JOIN Users u ON o.customer_id = u.user_id
    WHERE o.restaurant_id = @restaurant_id
    ORDER BY o.created_at DESC
  `;
  const result = await db.request()
    .input('restaurant_id', sql.Int, restaurant_id)
    .query(query);
  return result.recordset;
};

// Get orders by customer email
export const getOrdersByCustomerService = async (email: string): Promise<OrderResponse[]> => {
  const db = await getDbPool();
  
  console.log('🔍 Searching for user with email:', email);
  
  // First get user by email with case-insensitive search
  const userQuery = `
    SELECT user_id, first_name, last_name, email, phone_number
    FROM Users 
    WHERE LOWER(email) = LOWER(@email)
  `;
  const userResult = await db.request()
    .input('email', sql.NVarChar, email)
    .query(userQuery);

  console.log('👤 User query result:', userResult.recordset);

  if (userResult.recordset.length === 0) {
    console.log('❌ No user found with email:', email);
    return [];
  }

  const userId = userResult.recordset[0].user_id;
  const customerName = `${userResult.recordset[0].first_name} ${userResult.recordset[0].last_name}`;
  const customerEmail = userResult.recordset[0].email;
  const customerPhone = userResult.recordset[0].phone_number;

  console.log('📦 Fetching orders for user ID:', userId, 'Name:', customerName);

  // Get orders with proper joins to include customer information
  const ordersQuery = `
    SELECT 
      o.order_id,
      o.restaurant_id,
      o.customer_id,
      o.order_type,
      o.status,
      o.total_amount,
      o.created_at,
      r.name as restaurant_name,
      u.first_name + ' ' + u.last_name as customer_name,
      u.email as customer_email,
      u.phone_number as customer_phone
    FROM Orders o
    INNER JOIN Restaurants r ON o.restaurant_id = r.restaurant_id
    INNER JOIN Users u ON o.customer_id = u.user_id
    WHERE o.customer_id = @customer_id
    ORDER BY o.created_at DESC
  `;
  const ordersResult = await db.request()
    .input('customer_id', sql.Int, userId)
    .query(ordersQuery);

  console.log('📊 Orders found:', ordersResult.recordset.length);

  // Get order items for each order
  const ordersWithItems = await Promise.all(
    ordersResult.recordset.map(async (order) => {
      const itemsQuery = `
        SELECT 
          oi.order_item_id,
          oi.menu_item_id,
          oi.quantity,
          oi.unit_price,
          oi.total_price,
          mi.name as menu_item_name,
          mi.description as menu_item_description
        FROM OrderItems oi
        INNER JOIN MenuItems mi ON oi.menu_item_id = mi.menu_item_id
        WHERE oi.order_id = @order_id
      `;
      
      const itemsResult = await db.request()
        .input('order_id', sql.Int, order.order_id)
        .query(itemsQuery);

      return {
        ...order,
        order_items: itemsResult.recordset
      };
    })
  );

  return ordersWithItems;
};

// Get orders by customer ID
export const getOrdersByCustomerIdService = async (customer_id: number): Promise<OrderResponse[]> => {
  const db = await getDbPool();
  
  console.log('🔍 [SERVICE] Fetching orders for customer ID:', customer_id);
  
  try {
    // First verify customer exists and get their details
    const customerQuery = `
      SELECT user_id, first_name, last_name, email, phone_number
      FROM Users 
      WHERE user_id = @customer_id
    `;
    
    const customerResult = await db.request()
      .input('customer_id', sql.Int, customer_id)
      .query(customerQuery);

    console.log('👤 [CUSTOMER QUERY RESULT] Records found:', customerResult.recordset.length);

    if (customerResult.recordset.length === 0) {
      console.log('❌ [NO CUSTOMER] No customer found with ID:', customer_id);
      return [];
    }

    const customerName = `${customerResult.recordset[0].first_name} ${customerResult.recordset[0].last_name}`;
    const customerEmail = customerResult.recordset[0].email;
    const customerPhone = customerResult.recordset[0].phone_number;

    console.log('✅ [CUSTOMER FOUND]', {
      customer_id,
      customerName, 
      customerEmail,
      customerPhone
    });

    // Get orders with proper joins
    const ordersQuery = `
      SELECT 
        o.order_id,
        o.restaurant_id,
        o.customer_id,
        o.order_type,
        o.status,
        o.total_amount,
        o.created_at,
        r.name as restaurant_name,
        u.first_name + ' ' + u.last_name as customer_name,
        u.email as customer_email,
        u.phone_number as customer_phone
      FROM Orders o
      INNER JOIN Restaurants r ON o.restaurant_id = r.restaurant_id
      INNER JOIN Users u ON o.customer_id = u.user_id
      WHERE o.customer_id = @customer_id
      ORDER BY o.created_at DESC
    `;
    
    const ordersResult = await db.request()
      .input('customer_id', sql.Int, customer_id)
      .query(ordersQuery);

    console.log('📦 [ORDERS QUERY RESULT] Orders found:', ordersResult.recordset.length);

    // Get order items for each order
    const ordersWithItems = await Promise.all(
      ordersResult.recordset.map(async (order) => {
        const itemsQuery = `
          SELECT 
            oi.order_item_id,
            oi.menu_item_id,
            oi.quantity,
            oi.unit_price,
            oi.total_price,
            mi.name as menu_item_name,
            mi.description as menu_item_description
          FROM OrderItems oi
          INNER JOIN MenuItems mi ON oi.menu_item_id = mi.menu_item_id
          WHERE oi.order_id = @order_id
        `;
        
        const itemsResult = await db.request()
          .input('order_id', sql.Int, order.order_id)
          .query(itemsQuery);

        return {
          ...order,
          order_items: itemsResult.recordset
        };
      })
    );

    console.log('✅ [SERVICE COMPLETE] Returning', ordersWithItems.length, 'orders with items');
    return ordersWithItems;

  } catch (error) {
    console.error('❌ [SERVICE ERROR] in getOrdersByCustomerIdService:', error);
    throw error;
  }
};

// Create a new order
export const createOrderService = async (
  restaurant_id: number,
  customer_id: number,
  order_type: string,
  total_amount: number,
  items: CreateOrderItem[] = []
): Promise<{order_id: number, message: string}> => {
  const db = await getDbPool();
  
  const transaction = db.transaction();
  
  try {
    await transaction.begin();

    console.log('📝 Creating order with:', { restaurant_id, customer_id, order_type, total_amount, items });

    // Create the order
    const orderResult = await transaction.request()
      .input('restaurant_id', sql.Int, restaurant_id)
      .input('customer_id', sql.Int, customer_id)
      .input('order_type', sql.NVarChar, order_type)
      .input('total_amount', sql.Decimal(10, 2), total_amount)
      .query(`
        INSERT INTO Orders (restaurant_id, customer_id, order_type, total_amount)
        OUTPUT INSERTED.order_id
        VALUES (@restaurant_id, @customer_id, @order_type, @total_amount)
      `);

    const orderId = orderResult.recordset[0].order_id;
    console.log('✅ Order created with ID:', orderId);

    // Create order items
    for (const item of items) {
      console.log('📦 Adding item:', item);
      await transaction.request()
        .input('order_id', sql.Int, orderId)
        .input('menu_item_id', sql.Int, item.menu_item_id)
        .input('quantity', sql.Int, item.quantity)
        .input('unit_price', sql.Decimal(10, 2), item.unit_price)
        .input('total_price', sql.Decimal(10, 2), item.unit_price * item.quantity)
        .query(`
          INSERT INTO OrderItems (order_id, menu_item_id, quantity, unit_price, total_price)
          VALUES (@order_id, @menu_item_id, @quantity, @unit_price, @total_price)
        `);
    }

    await transaction.commit();
    return { order_id: orderId, message: "Order created successfully 🎊" };

  } catch (error) {
    await transaction.rollback();
    console.error('❌ Error creating order:', error);
    throw new Error(`Failed to create order: ${error instanceof Error ? error.message : String(error)}`);
  }
};

// Update order
export const updateOrderService = async (
  order_id: number,
  restaurant_id: number,
  customer_id: number,
  order_type: string,
  status: string,
  total_amount: number
): Promise<OrderResponse | null> => {
  const db = await getDbPool();
  const query = `
    UPDATE Orders
    SET restaurant_id=@restaurant_id, customer_id=@customer_id,
        order_type=@order_type, status=@status, total_amount=@total_amount
    WHERE order_id=@order_id;
    SELECT * FROM Orders WHERE order_id=@order_id;
  `;
  const result = await db.request()
    .input('order_id', sql.Int, order_id)
    .input('restaurant_id', sql.Int, restaurant_id)
    .input('customer_id', sql.Int, customer_id)
    .input('order_type', sql.NVarChar, order_type)
    .input('status', sql.NVarChar, status)
    .input('total_amount', sql.Decimal(10, 2), total_amount)
    .query(query);

  return result.recordset[0] || null;
};

// Update order status only
export const updateOrderStatusService = async (order_id: number, status: string): Promise<OrderResponse | null> => {
  const db = await getDbPool();
  const query = `
    UPDATE Orders SET status=@status
    WHERE order_id=@order_id;
    SELECT * FROM Orders WHERE order_id=@order_id;
  `;
  const result = await db.request()
    .input('order_id', sql.Int, order_id)
    .input('status', sql.NVarChar, status)
    .query(query);

  return result.recordset[0] || null;
};

// Delete order
export const deleteOrderService = async (order_id: number): Promise<string> => {
  const db = await getDbPool();
  
  const transaction = db.transaction();
  
  try {
    await transaction.begin();
    
    // Delete order items first
    await transaction.request()
      .input('order_id', sql.Int, order_id)
      .query('DELETE FROM OrderItems WHERE order_id = @order_id');
    
    // Then delete the order
    await transaction.request()
      .input('order_id', sql.Int, order_id)
      .query('DELETE FROM Orders WHERE order_id = @order_id');
    
    await transaction.commit();
    return "Order deleted successfully 🎊";
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};