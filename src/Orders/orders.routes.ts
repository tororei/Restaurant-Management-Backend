import { Hono } from "hono";
import * as ordersController from "./orders.controller.js";

const orders = new Hono();

// Get all orders
orders.get("/", ordersController.getAllOrders);

// Get order by ID
orders.get("/:order_id", ordersController.getOrderById);

// Get orders by restaurant ID
orders.get("/restaurant/:restaurant_id", ordersController.getOrdersByRestaurant);

// Get orders by customer email (via query param)
orders.get("/customer", ordersController.getOrdersByCustomer);

// Get orders by customer ID - NEW ROUTE
orders.get("/customer/:customer_id", ordersController.getOrdersByCustomerId);

// Create new order
orders.post("/", ordersController.createOrder);

// Update order by ID
orders.put("/:order_id", ordersController.updateOrder);

// Update order status only
orders.patch("/:order_id/status", ordersController.updateOrderStatus);

// Delete order by ID
orders.delete("/:order_id", ordersController.deleteOrder);

export default orders;