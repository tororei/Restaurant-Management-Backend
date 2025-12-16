// src/server.ts
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import initDatabaseConnection from './db/config.js'

// Import route modules
import userRoutes from './Users/user.routes.js'
import restaurantRoutes from './Restaurant/restaurant.routes.js'
import categoryRoutes from './Categories/cathegories.routes.js'
import orderItemRoutes from './OrderItems/orderItems.routes.js'
import orderRoutes from './Orders/orders.routes.js'
import menuItemRoutes from './MenuItems/menuItems.routes.js'
import authRoutes from './Auth/auth.routes.js'

const app = new Hono()

// Enable CORS - ADD PATCH METHOD HERE
app.use('*', cors({
  origin: ['http://localhost:5174', 'http://localhost:5173'],
  credentials: true,
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'], // ADD PATCH HERE
  allowHeaders: ['Content-Type', 'Authorization'],
}))

// Debug route
app.get('/debug', (c) => {
  return c.json({
    message: 'Server is running',
    availableRoutes: [
      'GET  /',
      'POST /api/auth/login',
      'POST /api/auth/register',
      'GET  /api/auth/profile',
      'PATCH /api/auth/change-password'
    ]
  })
})

// Test route
app.get('/api/test-auth', (c) => {
  return c.json({ message: 'Auth routes are accessible' })
})

// Root route
app.get('/', (c) => {
  return c.text('Hello Hono!')
})

// 404 handler
app.notFound((c) => {
  return c.json({
    success: false,
    message: 'Route not found',
    path: c.req.path,
    availableRoutes: [
      '/api/auth/login',
      '/api/auth/register',
      '/api/auth/profile',
      '/api/users',
      '/api/restaurants',
      '/api/orders',
      '/api/categories',
      '/api/order-items',
      '/api/menu-items'
    ]
  }, 404)
})

// Mount API routes with proper prefixes
app.route("/api/auth", authRoutes)
app.route("/api/users", userRoutes)
app.route("/api/restaurants", restaurantRoutes)
app.route("/api/categories", categoryRoutes)
app.route("/api/orders", orderRoutes)
app.route("/api/order-items", orderItemRoutes)
app.route("/api/menu-items", menuItemRoutes)

const port = Number(process.env.PORTS) || 3000

// Initialize DB connection and start server
initDatabaseConnection()
  .then(() => {
    serve({
      fetch: app.fetch,
      port
    }, (info) => {
      console.log(`🚀 Server is running on http://localhost:${info.port}`)
      console.log(`🔍 Debug endpoint: http://localhost:${info.port}/debug`)
      console.log(`🔍 Test auth: http://localhost:${info.port}/api/test-auth`)
    })
  })
  .catch((error: Error) => {
    console.error('Failed to initialize database connection:', error)
  })