import express from 'express';
import { generateAdminToken } from '../middleware/auth.js';
import { z } from 'zod';

const router = express.Router();

// Simple login schema
const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
});

/**
 * Simple login endpoint for development/testing
 * In production, integrate with proper authentication system
 */
router.post('/login', (req, res) => {
  try {
    const { username, password } = loginSchema.parse(req.body);

    // Simple hardcoded admin check for development
    // In production, verify against database with bcrypt
    if (username === 'admin' && password === 'admin123') {
      const token = generateAdminToken('admin-001', username);

      return res.json({
        success: true,
        message: 'Login successful',
        data: {
          token,
          user: {
            username,
            isAdmin: true
          }
        }
      });
    }

    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid credentials'
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * Token validation endpoint
 */
router.get('/validate', (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Missing or invalid authorization header'
    });
  }

  // If we reach here, token is valid (middleware would have caught invalid tokens)
  res.json({
    success: true,
    message: 'Token is valid'
  });
});

export default router;
