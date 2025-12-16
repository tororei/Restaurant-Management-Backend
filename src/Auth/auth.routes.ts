import { Hono } from 'hono'
import * as authControllers from './auth.controller.js'
import { authMiddleware } from '../middlewares/auth.middlewares.js'

const authRoutes = new Hono()

// Register new user (OPEN - but you might want to make this ADMIN ONLY too)
authRoutes.post('/register', authControllers.register)

// Login user (OPEN)
authRoutes.post('/login', authControllers.login)

// Get current user profile (PROTECTED - users can see their own profile)
authRoutes.get('/profile', authMiddleware, authControllers.getProfile)

// Change password (PROTECTED - users can change their own password)
authRoutes.patch('/change-password', authMiddleware, authControllers.changePassword)

export default authRoutes