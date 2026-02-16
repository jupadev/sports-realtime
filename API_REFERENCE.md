# API Reference - Sports Realtime Broadcast Engine

Complete API documentation for REST endpoints and WebSocket messages.

## Base URLs

- **REST API**: `http://localhost:5000/api`
- **WebSocket**: `ws://localhost:5000/ws`

## Authentication

Admin endpoints require JWT authentication via Bearer token.

```
Authorization: Bearer <your-jwt-token>
```

Get token by logging in through `/api/auth/login`.

---

## REST API Endpoints

### Authentication

#### POST `/api/auth/login`

Login to get admin JWT token.

**Request Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "username": "admin",
      "isAdmin": true
    }
  }
}
```

**Errors:**
- `401 Unauthorized`: Invalid credentials
- `400 Bad Request`: Validation failed

---

### Matches (Public Endpoints)

#### GET `/api/matches`

Get all matches with optional filters.

**Query Parameters:**
- `status` (optional): Filter by status (`live`, `scheduled`, `finished`)
- `sport` (optional): Filter by sport (`cricket`, `football`, `basketball`, `tennis`)

**Response (200 OK):**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "id": "uuid",
      "home_team": "Mumbai Indians",
      "away_team": "Chennai Super Kings",
      "sport": "cricket",
      "status": "live",
      "home_score": 187,
      "away_score": 145,
      "current_over": "16.3",
      "venue": "Wankhede Stadium, Mumbai",
      "start_time": "2026-02-15T14:00:00Z",
      "created_at": "2026-02-15T10:00:00Z",
      "updated_at": "2026-02-15T14:30:00Z"
    }
  ]
}
```

**Rate Limit:** 150 requests/minute per IP

---

#### GET `/api/matches/live`

Get all live matches.

**Response (200 OK):**
```json
{
  "success": true,
  "count": 2,
  "data": [...]
}
```

---

#### GET `/api/matches/upcoming`

Get all upcoming/scheduled matches.

**Response (200 OK):**
```json
{
  "success": true,
  "count": 1,
  "data": [...]
}
```

---

#### GET `/api/matches/:id`

Get a single match by ID.

**Path Parameters:**
- `id`: Match UUID

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "home_team": "Mumbai Indians",
    ...
  }
}
```

**Errors:**
- `404 Not Found`: Match not found

---

#### GET `/api/matches/:id/commentary`

Get match details with commentary.

**Path Parameters:**
- `id`: Match UUID

**Query Parameters:**
- `limit` (optional): Number of commentary items (default: 20, max: 100)
- `offset` (optional): Offset for pagination (default: 0)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "match": {...},
    "commentary": [
      {
        "id": "uuid",
        "match_id": "uuid",
        "text": "SIX! Massive hit!",
        "event_type": "six",
        "over": "16.3",
        "runs": 6,
        "is_highlight": true,
        "timestamp": "2026-02-15T14:30:00Z"
      }
    ]
  }
}
```

---

### Broadcast (Admin Endpoints)

#### POST `/api/broadcast/update-score`

Update match score and broadcast to all clients.

**Authentication:** Required (JWT)

**Request Body:**
```json
{
  "matchId": "uuid",
  "homeScore": 187,
  "awayScore": 145,
  "currentOver": "16.3",
  "status": "live"
}
```

**Validation Rules:**
- `matchId`: Must be valid UUID
- `homeScore`: Integer >= 0
- `awayScore`: Integer >= 0
- `currentOver`: String (max 20 chars) - optional
- `status`: Enum (`scheduled`, `live`, `finished`) - optional

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Score updated and broadcast to all clients",
  "data": {
    "id": "uuid",
    "home_score": 187,
    "away_score": 145,
    ...
  }
}
```

**Errors:**
- `400 Bad Request`: Validation failed (Zod error with details)
- `401 Unauthorized`: Missing/invalid token
- `429 Too Many Requests`: Rate limit exceeded (20/min)

**Rate Limit:** 20 requests/minute per IP

---

#### POST `/api/broadcast/add-commentary`

Add commentary and broadcast to all clients.

**Authentication:** Required (JWT)

**Request Body:**
```json
{
  "matchId": "uuid",
  "text": "SIX! What a massive hit!",
  "eventType": "six",
  "over": "16.3",
  "runs": 6,
  "isHighlight": true
}
```

**Validation Rules:**
- `matchId`: Must be valid UUID
- `text`: String (1-500 chars)
- `eventType`: Enum (`wicket`, `goal`, `boundary`, `six`, `four`, `out`, `penalty`, `corner`, `general`)
- `over`: String (max 20 chars) - optional
- `runs`: Integer (0-10) - optional
- `isHighlight`: Boolean (default: false)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Commentary added and broadcast to all clients",
  "data": {
    "id": "uuid",
    "match_id": "uuid",
    "text": "SIX! What a massive hit!",
    "event_type": "six",
    ...
  }
}
```

**Errors:**
- `400 Bad Request`: Validation failed
- `401 Unauthorized`: Missing/invalid token
- `429 Too Many Requests`: Rate limit exceeded (20/min)

**Rate Limit:** 20 requests/minute per IP

---

#### PATCH `/api/broadcast/match-status/:matchId`

Update match status and broadcast to all clients.

**Authentication:** Required (JWT)

**Path Parameters:**
- `matchId`: Match UUID

**Request Body:**
```json
{
  "status": "finished"
}
```

**Validation Rules:**
- `status`: Enum (`scheduled`, `live`, `finished`)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Match status updated and broadcast to all clients",
  "data": {...}
}
```

**Rate Limit:** 20 requests/minute per IP

---

## WebSocket API

### Connection

Connect to WebSocket endpoint:

```javascript
const ws = new WebSocket('ws://localhost:5000/ws');
```

### Client → Server Messages

All messages must be valid JSON.

#### Subscribe to Match

Subscribe to real-time updates for a specific match.

```json
{
  "type": "subscribe",
  "matchId": "uuid"
}
```

**Response:**
```json
{
  "type": "match:initial",
  "matchId": "uuid",
  "data": {
    "match": {...},
    "commentary": [...]
  }
}
```

---

#### Unsubscribe from Match

Stop receiving updates for a match.

```json
{
  "type": "unsubscribe",
  "matchId": "uuid"
}
```

**Response:**
```json
{
  "type": "unsubscribed",
  "matchId": "uuid"
}
```

---

#### Ping

Check connection status.

```json
{
  "type": "ping"
}
```

**Response:**
```json
{
  "type": "pong",
  "timestamp": 1676472345000
}
```

---

### Server → Client Messages

#### Connected

Sent immediately after WebSocket connection established.

```json
{
  "type": "connected",
  "clientId": "uuid",
  "timestamp": 1676472345000
}
```

---

#### Match Initial Data

Sent after subscribing to a match.

```json
{
  "type": "match:initial",
  "matchId": "uuid",
  "data": {
    "match": {
      "id": "uuid",
      "home_team": "Mumbai Indians",
      "away_team": "Chennai Super Kings",
      "sport": "cricket",
      "status": "live",
      "home_score": 187,
      "away_score": 145,
      "current_over": "16.3",
      ...
    },
    "commentary": [...]
  }
}
```

---

#### Score Update

Broadcast when match score is updated.

```json
{
  "type": "score:update",
  "matchId": "uuid",
  "data": {
    "id": "uuid",
    "homeScore": 188,
    "awayScore": 145,
    "currentOver": "16.4",
    "status": "live",
    "updatedAt": "2026-02-15T14:30:00Z"
  }
}
```

---

#### New Commentary

Broadcast when new commentary is added.

```json
{
  "type": "commentary:new",
  "matchId": "uuid",
  "data": {
    "id": "uuid",
    "text": "SIX! Massive hit!",
    "eventType": "six",
    "over": "16.4",
    "runs": 6,
    "isHighlight": true,
    "timestamp": "2026-02-15T14:30:00Z"
  }
}
```

---

#### Match Status Change

Broadcast when match status changes.

```json
{
  "type": "match:status",
  "matchId": "uuid",
  "status": "finished",
  "data": {...}
}
```

---

#### Error

Sent when client sends invalid message.

```json
{
  "type": "error",
  "message": "Invalid message format",
  "code": "VALIDATION_ERROR",
  "details": [...]
}
```

**Error Codes:**
- `VALIDATION_ERROR`: Message failed Zod validation
- `PARSE_ERROR`: Invalid JSON
- `SUBSCRIBE_FAILED`: Failed to subscribe to match
- `FETCH_ERROR`: Failed to fetch initial match data
- `INTERNAL_ERROR`: Server error

---

## Error Responses

All API errors follow this format:

```json
{
  "error": "Error type",
  "message": "Human-readable error message",
  "details": [] // Optional - Zod validation errors
}
```

### Common HTTP Status Codes

- `200 OK`: Request successful
- `201 Created`: Resource created successfully
- `400 Bad Request`: Validation failed (Zod error)
- `401 Unauthorized`: Missing/invalid authentication
- `403 Forbidden`: Blocked by Arcjet Shield/Bot detection
- `404 Not Found`: Resource not found
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server error

---

## Rate Limiting (Arcjet)

### Public Endpoints
- **Limit**: 150 requests/minute per IP
- **Response**: `429 Too Many Requests`

### Admin Endpoints
- **Limit**: 20 requests/minute per IP
- **Response**: `429 Too Many Requests`

**Rate limit headers** (when Arcjet is enabled):
```
X-RateLimit-Limit: 150
X-RateLimit-Remaining: 149
X-RateLimit-Reset: 1676472400
```

---

## Security Features (Arcjet)

When `ARCJET_KEY` is configured, all requests are protected by:

1. **Shield**: DDoS protection and suspicious activity detection
2. **Bot Detection**: Blocks automated scrapers (allows search engines)
3. **Rate Limiting**: Prevents API abuse

**Blocked Response:**
```json
{
  "error": "Forbidden",
  "message": "Request blocked by security shield"
}
```

---

## Testing with cURL

### Get all matches
```bash
curl http://localhost:5000/api/matches
```

### Login as admin
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### Update score (admin)
```bash
curl -X POST http://localhost:5000/api/broadcast/update-score \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "matchId": "uuid-here",
    "homeScore": 200,
    "awayScore": 150,
    "currentOver": "18.2",
    "status": "live"
  }'
```

### Add commentary (admin)
```bash
curl -X POST http://localhost:5000/api/broadcast/add-commentary \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "matchId": "uuid-here",
    "text": "SIX! What a shot!",
    "eventType": "six",
    "over": "18.2",
    "runs": 6,
    "isHighlight": true
  }'
```

---

## WebSocket Testing (Browser Console)

```javascript
// Connect to WebSocket
const ws = new WebSocket('ws://localhost:5000/ws');

ws.onopen = () => {
  console.log('Connected!');

  // Subscribe to a match
  ws.send(JSON.stringify({
    type: 'subscribe',
    matchId: 'your-match-uuid-here'
  }));
};

ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  console.log('Received:', message);
};

ws.onerror = (error) => {
  console.error('WebSocket error:', error);
};

ws.onclose = () => {
  console.log('Disconnected');
};
```

---

## Health Check

### GET `/health`

Check server health and WebSocket statistics.

**Response (200 OK):**
```json
{
  "status": "healthy",
  "timestamp": "2026-02-15T14:30:00Z",
  "uptime": 12345.67,
  "websocket": {
    "totalClients": 150,
    "totalRooms": 5,
    "roomDetails": [
      {
        "roomId": "match:uuid",
        "clientCount": 30
      }
    ]
  }
}
```

---

## Need Help?

- See [SETUP.md](SETUP.md) for setup instructions
- See [README.md](README.md) for architecture overview
- Check backend logs for detailed error messages
- Verify Zod validation errors in API responses
