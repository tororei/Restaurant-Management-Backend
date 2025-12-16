import { Hono } from 'hono'
import * as userControllers from './user.controller.js'
import { authMiddleware, adminMiddleware } from '../middlewares/auth.middlewares.js'

const userRoutes = new Hono()

console.log('✅ User routes module loaded successfully')

// Public test endpoint (no auth)
userRoutes.get('/public-test', (c) => {
  console.log('✅ /api/users/public-test called successfully!')
  return c.json({ 
    message: 'User public route works!',
    timestamp: new Date().toISOString()
  })
})

// ✅ CORRECTED - Remove duplicate /users from all paths
// Get all users (ADMIN ONLY)
userRoutes.get('/', authMiddleware, adminMiddleware, userControllers.getAllUsers)          // /api/users

// Get user by user_id (ADMIN ONLY)
userRoutes.get('/:user_id', authMiddleware, adminMiddleware, userControllers.getUserById)  // /api/users/:user_id

// Create new user (ADMIN ONLY)
userRoutes.post('/', authMiddleware, adminMiddleware, userControllers.createUser)          // /api/users

// Update user by user_id
userRoutes.put('/:user_id', authMiddleware, adminMiddleware, userControllers.updateUser)   // /api/users/:user_id

// Delete user by user_id (ADMIN ONLY)
userRoutes.delete('/:user_id', authMiddleware, adminMiddleware, userControllers.deleteUser) // /api/users/:user_id

export default userRoutes