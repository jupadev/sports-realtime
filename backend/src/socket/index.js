import { handleConnection } from './handlers/connectionHandler.js';
import logger from '../utils/logger.js';

export function setupWebSocketHandlers(wss) {
  wss.on('connection', (ws, req) => {
    handleConnection(ws, req);
  });

  wss.on('error', (error) => {
    logger.error('WebSocket server error:', error);
  });

  logger.success('WebSocket handlers registered');
}

export default setupWebSocketHandlers;
