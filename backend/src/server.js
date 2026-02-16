import express from 'express';
import { createServer } from 'http';
import cors from 'cors';
import morgan from 'morgan';
import { config } from 'dotenv';
import { initializeWebSocketServer, getStats } from './config/websocket.js';
import setupWebSocketHandlers from './socket/index.js';
import { arcjetProtect } from './middleware/arcjetProtection.js';
import broadcastRoutes from './routes/broadcastRoutes.js';
import matchRoutes from './routes/matchRoutes.js';
import authRoutes from './routes/authRoutes.js';
import logger from './utils/logger.js';

// Load environment variables
config();

const app = express();
const server = createServer(app);

// Initialize WebSocket server
const wss = initializeWebSocketServer(server);

// Set up WebSocket handlers
setupWebSocketHandlers(wss);

// Middleware
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HTTP request logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Apply Arcjet Shield globally to all routes
app.use(arcjetProtect);

// Health check endpoint
app.get('/health', (req, res) => {
  const stats = getStats();
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    websocket: {
      totalClients: stats.totalClients,
      totalRooms: stats.totalRooms,
      rooms: stats.roomDetails
    }
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/broadcast', broadcastRoutes);
app.use('/api/matches', matchRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'Sports Realtime Broadcast Engine',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/health',
      websocket: '/ws',
      api: {
        auth: '/api/auth',
        matches: '/api/matches',
        broadcast: '/api/broadcast'
      }
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: `Route ${req.method} ${req.path} not found`
  });
});

// Global error handler
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);

  res.status(err.status || 500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  logger.success(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🚀 Sports Realtime Broadcast Engine                    ║
║                                                           ║
║   Server running on: http://localhost:${PORT}           ║
║   WebSocket endpoint: ws://localhost:${PORT}/ws          ║
║   Environment: ${process.env.NODE_ENV || 'development'}                                  ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);

  logger.info('Server is ready to accept connections');
  logger.info('Press CTRL+C to stop the server');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('\nSIGINT signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

export default app;
