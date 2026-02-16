import { v4 as uuidv4 } from 'uuid';
import { addClient, removeClient, joinRoom, leaveRoom, sendToClient } from '../../config/websocket.js';
import { clientMessageSchema } from '../../schemas/wsMessageSchemas.js';
import supabase from '../../config/supabase.js';
import commentaryService from '../../services/commentaryService.js';
import { z } from 'zod';
import logger from '../../utils/logger.js';

export function handleConnection(ws, req) {
  const clientId = uuidv4();

  logger.websocket(`Client connected: ${clientId} from ${req.socket.remoteAddress}`);
  addClient(clientId, ws);

  // Send connection confirmation
  sendToClient(clientId, {
    type: 'connected',
    clientId,
    timestamp: Date.now()
  });

  // Handle incoming messages
  ws.on('message', async (rawMessage) => {
    try {
      const message = JSON.parse(rawMessage.toString());

      // Validate message with Zod
      const validatedMessage = clientMessageSchema.parse(message);

      // Route message based on type
      switch (validatedMessage.type) {
        case 'subscribe':
          await handleSubscribe(clientId, validatedMessage.matchId);
          break;

        case 'unsubscribe':
          handleUnsubscribe(clientId, validatedMessage.matchId);
          break;

        case 'ping':
          sendToClient(clientId, {
            type: 'pong',
            timestamp: Date.now()
          });
          break;

        default:
          sendToClient(clientId, {
            type: 'error',
            message: 'Unknown message type',
            code: 'UNKNOWN_TYPE'
          });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        logger.warn(`Client ${clientId} sent invalid message:`, error.errors);
        sendToClient(clientId, {
          type: 'error',
          message: 'Invalid message format',
          code: 'VALIDATION_ERROR',
          details: error.errors
        });
      } else if (error instanceof SyntaxError) {
        logger.warn(`Client ${clientId} sent malformed JSON`);
        sendToClient(clientId, {
          type: 'error',
          message: 'Invalid JSON',
          code: 'PARSE_ERROR'
        });
      } else {
        logger.error(`Message handling error for client ${clientId}:`, error);
        sendToClient(clientId, {
          type: 'error',
          message: 'Internal server error',
          code: 'INTERNAL_ERROR'
        });
      }
    }
  });

  // Handle client disconnect
  ws.on('close', () => {
    logger.websocket(`Client disconnected: ${clientId}`);
    removeClient(clientId);
  });

  // Handle errors
  ws.on('error', (error) => {
    logger.error(`WebSocket error for client ${clientId}:`, error);
    removeClient(clientId);
  });
}

/**
 * Handle client subscribing to a match
 */
async function handleSubscribe(clientId, matchId) {
  // Join the room
  const joined = joinRoom(clientId, `match:${matchId}`);

  if (!joined) {
    logger.warn(`Client ${clientId} failed to join match ${matchId}`);
    sendToClient(clientId, {
      type: 'error',
      message: 'Failed to subscribe to match',
      code: 'SUBSCRIBE_FAILED'
    });
    return;
  }

  // Fetch and send initial match data
  try {
    const { data: match, error: matchError } = await supabase
      .from('matches')
      .select('*')
      .eq('id', matchId)
      .single();

    if (matchError) {
      logger.error(`Failed to fetch match ${matchId}:`, matchError);
      throw matchError;
    }

    // Fetch recent commentary
    const commentary = await commentaryService.getCommentaryByMatch(matchId, { limit: 20 });

    // Send initial data
    sendToClient(clientId, {
      type: 'match:initial',
      matchId,
      data: {
        match,
        commentary: commentary || []
      }
    });

    logger.websocket(`Client ${clientId} subscribed to match ${matchId}`);
  } catch (error) {
    logger.error('Error fetching initial match data:', error);
    sendToClient(clientId, {
      type: 'error',
      message: 'Failed to fetch match data',
      code: 'FETCH_ERROR'
    });

    // Remove from room if data fetch failed
    leaveRoom(clientId, `match:${matchId}`);
  }
}

/**
 * Handle client unsubscribing from a match
 */
function handleUnsubscribe(clientId, matchId) {
  leaveRoom(clientId, `match:${matchId}`);

  sendToClient(clientId, {
    type: 'unsubscribed',
    matchId
  });

  logger.websocket(`Client ${clientId} unsubscribed from match ${matchId}`);
}
