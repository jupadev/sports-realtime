import { WebSocketServer } from 'ws';
import redis from './redis.js';
import { v4 as uuidv4 } from 'uuid';

// Client storage: Map<clientId, { ws: WebSocket, rooms: Set<string>, isAlive: boolean }>
const clients = new Map();

// Room storage: Map<roomId, Set<clientId>>
const rooms = new Map();

export function initializeWebSocketServer(server) {
  const wss = new WebSocketServer({
    server,
    path: '/ws',
    perMessageDeflate: false, // Disable compression for lower latency
    maxPayload: 1024 * 1024, // 1MB max message size
    clientTracking: true
  });

  // Heartbeat mechanism to detect dead connections
  const heartbeatInterval = setInterval(() => {
    clients.forEach((client, clientId) => {
      if (!client.isAlive) {
        console.log(`Client ${clientId} failed heartbeat, removing...`);
        removeClient(clientId);
        return;
      }
      client.isAlive = false;
      client.ws.ping();
    });
  }, 30000); // Every 30 seconds

  // Handle server shutdown
  wss.on('close', () => {
    clearInterval(heartbeatInterval);
  });

  // Subscribe to Redis pub/sub for cross-server broadcasting
  const redisSub = redis.duplicate();

  redisSub.connect().then(() => {
    console.log('✅ Redis subscriber connected for WebSocket broadcasting');

    redisSub.subscribe('broadcast:all', (message) => {
      try {
        const { data } = JSON.parse(message);
        broadcastToAll(data);
      } catch (err) {
        console.error('Redis message parse error:', err);
      }
    });

    redisSub.subscribe('broadcast:room', (message) => {
      try {
        const { room, data } = JSON.parse(message);
        broadcastToRoom(room, data);
      } catch (err) {
        console.error('Redis message parse error:', err);
      }
    });
  }).catch(err => {
    console.error('❌ Redis subscriber connection failed:', err);
  });

  console.log('✅ WebSocket server initialized with Redis pub/sub');
  return wss;
}

/**
 * Add a client to storage
 */
export function addClient(clientId, ws) {
  clients.set(clientId, {
    ws,
    rooms: new Set(),
    isAlive: true
  });

  // Handle pong responses for heartbeat
  ws.on('pong', () => {
    const client = clients.get(clientId);
    if (client) client.isAlive = true;
  });
}

/**
 * Remove a client from storage and all rooms
 */
export function removeClient(clientId) {
  const client = clients.get(clientId);
  if (!client) return;

  // Remove from all rooms
  client.rooms.forEach(room => {
    leaveRoom(clientId, room);
  });

  // Close WebSocket connection
  if (client.ws.readyState === 1) { // WebSocket.OPEN
    client.ws.close();
  }

  clients.delete(clientId);
}

/**
 * Join a client to a room
 */
export function joinRoom(clientId, roomId) {
  const client = clients.get(clientId);
  if (!client) return false;

  // Add room to client's room set
  client.rooms.add(roomId);

  // Add client to room's client set
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Set());
  }
  rooms.get(roomId).add(clientId);

  console.log(`Client ${clientId} joined room: ${roomId}`);
  return true;
}

/**
 * Remove a client from a room
 */
export function leaveRoom(clientId, roomId) {
  const client = clients.get(clientId);
  if (client) {
    client.rooms.delete(roomId);
  }

  const room = rooms.get(roomId);
  if (room) {
    room.delete(clientId);
    if (room.size === 0) {
      rooms.delete(roomId); // Clean up empty rooms
    }
  }

  console.log(`Client ${clientId} left room: ${roomId}`);
}

/**
 * Broadcast message to all clients in a specific room
 */
export function broadcastToRoom(roomId, data) {
  const room = rooms.get(roomId);
  if (!room) return;

  const message = JSON.stringify(data);
  let sentCount = 0;

  room.forEach(clientId => {
    const client = clients.get(clientId);
    if (client && client.ws.readyState === 1) { // WebSocket.OPEN
      client.ws.send(message);
      sentCount++;
    }
  });

  console.log(`Broadcast to room ${roomId}: ${sentCount} clients`);
}

/**
 * Broadcast message to all connected clients
 */
export function broadcastToAll(data) {
  const message = JSON.stringify(data);
  let sentCount = 0;

  clients.forEach((client) => {
    if (client.ws.readyState === 1) { // WebSocket.OPEN
      client.ws.send(message);
      sentCount++;
    }
  });

  console.log(`Broadcast to all: ${sentCount} clients`);
}

/**
 * Send message to a specific client
 */
export function sendToClient(clientId, data) {
  const client = clients.get(clientId);
  if (!client || client.ws.readyState !== 1) { // WebSocket.OPEN
    return false;
  }

  client.ws.send(JSON.stringify(data));
  return true;
}

/**
 * Get connection statistics
 */
export function getStats() {
  return {
    totalClients: clients.size,
    totalRooms: rooms.size,
    roomDetails: Array.from(rooms.entries()).map(([roomId, clientIds]) => ({
      roomId,
      clientCount: clientIds.size
    }))
  };
}

export { clients, rooms };
