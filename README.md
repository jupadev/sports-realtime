# Real-Time Sports Broadcast Engine

High-performance WebSocket broadcast engine for delivering live sports scores, commentary, and ball-by-ball updates to 100,000+ simultaneous users with sub-second latency.

## Features

- 🚀 **High Performance**: Handle 100K+ concurrent WebSocket connections
- ⚡ **Sub-second Latency**: Real-time score and commentary updates
- 🔒 **Enterprise Security**: Arcjet protection (DDoS, rate limiting, bot detection)
- ✅ **Type-Safe**: Zod validation for all API and WebSocket messages
- 📡 **Scalable**: Redis pub/sub for horizontal scaling across multiple servers
- 🏏 **Multi-Sport**: Cricket, football, basketball, and more

## Tech Stack

### Backend
- Node.js + Express
- Native WebSocket (ws library)
- Redis (caching + pub/sub)
- Supabase (PostgreSQL)
- Arcjet (security)
- Zod (validation)

### Frontend
- React + Vite
- Tailwind CSS + DaisyUI
- Native WebSocket API
- Axios

## Quick Start

### Prerequisites
- Node.js 18+
- Redis (local or cloud)
- Supabase account

### 1. Clone and Install

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your Supabase, Redis, and Arcjet credentials

# Frontend
cd ../frontend
cp .env.example .env
# Edit .env with your WebSocket and API URLs
```

### 3. Set Up Database

Run the SQL schema in your Supabase SQL editor (see `backend/schema.sql`)

### 4. Seed Data

```bash
cd backend
npm run seed
```

### 5. Start Servers

```bash
# Terminal 1: Start backend
cd backend
npm run dev

# Terminal 2: Start frontend
cd frontend
npm run dev
```

### 6. Access Application

- **Public Scoreboard**: http://localhost:5173
- **Admin Panel**: http://localhost:5173/admin
- **WebSocket**: ws://localhost:5000/ws
- **API**: http://localhost:5000/api

## Project Structure

```
sports-realtime/
├── backend/
│   ├── src/
│   │   ├── config/         # Supabase, Redis, WebSocket, Arcjet
│   │   ├── schemas/        # Zod validation schemas
│   │   ├── controllers/    # API request handlers
│   │   ├── services/       # Business logic (broadcast engine)
│   │   ├── socket/         # WebSocket handlers
│   │   ├── middleware/     # Auth, Arcjet protection
│   │   ├── routes/         # Express routes
│   │   └── server.js       # Main entry point
│   ├── data.json           # Sample match data
│   └── seed.js             # Database seeding script
│
└── frontend/
    └── src/
        ├── components/
        │   ├── scoreboard/ # Public scoreboard components
        │   └── admin/      # Admin panel components
        ├── hooks/          # Custom React hooks
        ├── services/       # API and WebSocket clients
        └── App.jsx

## Security Features (Arcjet)

- **DDoS Protection**: Shield against malicious traffic spikes
- **Rate Limiting**: Admin endpoints (20 req/min), Public endpoints (150 req/min)
- **Bot Detection**: Block automated scrapers while allowing search engines
- **Suspicious Activity Detection**: Real-time threat analysis

## WebSocket API

### Client → Server Messages

**Subscribe to Match**
```json
{
  "type": "subscribe",
  "matchId": "uuid-here"
}
```

**Unsubscribe from Match**
```json
{
  "type": "unsubscribe",
  "matchId": "uuid-here"
}
```

### Server → Client Messages

**Score Update**
```json
{
  "type": "score:update",
  "matchId": "uuid",
  "data": {
    "id": "uuid",
    "homeScore": 187,
    "awayScore": 145,
    "currentOver": "16.3",
    "status": "live",
    "updatedAt": "2026-02-15T10:30:00Z"
  }
}
```

**New Commentary**
```json
{
  "type": "commentary:new",
  "matchId": "uuid",
  "data": {
    "id": "uuid",
    "text": "SIX! Massive hit!",
    "eventType": "six",
    "over": "16.3",
    "runs": 6,
    "isHighlight": true,
    "timestamp": "2026-02-15T10:30:00Z"
  }
}
```

## REST API

### Public Endpoints (Rate Limited: 150 req/min)

- `GET /api/matches` - Get all matches
- `GET /api/matches/:id` - Get match by ID

### Admin Endpoints (Rate Limited: 20 req/min, JWT Required)

- `POST /api/broadcast/update-score` - Update match score
- `POST /api/broadcast/add-commentary` - Add commentary
- `PATCH /api/broadcast/match-status` - Change match status

## Performance Targets

- ✅ 100,000+ concurrent WebSocket connections
- ✅ <500ms broadcast latency
- ✅ Room-based subscriptions (efficient event routing)
- ✅ Automatic reconnection with exponential backoff
- ✅ Heartbeat mechanism (30s interval)
- ✅ Memory efficient (no leaks after 1+ hour operation)

## Testing

### End-to-End Test
1. Start backend and frontend servers
2. Open public scoreboard at http://localhost:5173
3. Open admin panel at http://localhost:5173/admin
4. Update a score from admin panel
5. Verify scoreboard updates instantly (<1 second)

### Load Test
```bash
# Using Artillery (install separately)
artillery quick --count 1000 --num 10 ws://localhost:5000/ws
```

## Deployment

### Backend
- Railway / Render / DigitalOcean
- Ensure WebSocket support enabled
- Set environment variables
- Configure Redis production instance

### Frontend
- Vercel / Netlify
- Set `VITE_WS_URL` to production WebSocket URL (wss://)
- Set `VITE_API_URL` to production API URL

### Load Balancing
- Use sticky sessions for WebSocket connections
- Redis pub/sub enables cross-server broadcasting
- Horizontal scaling with multiple backend instances

## License

MIT

## Contributing

Pull requests welcome! Please ensure all Zod schemas are validated and Arcjet protection is tested.
