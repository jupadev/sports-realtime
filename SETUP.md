# Sports Realtime - Setup Guide

Complete guide to get the real-time sports broadcast engine running on your local machine.

## Prerequisites

Before starting, ensure you have:

- **Node.js** 18+ installed
- **Redis** installed and running (local or cloud)
- **Supabase** account created
- **Git** installed

## Step 1: Clone and Install Dependencies

```bash
# Navigate to project directory
cd sports-realtime

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

## Step 2: Set Up Supabase

### 2.1 Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in
3. Create a new project
4. Wait for project setup to complete

### 2.2 Run Database Schema

1. Open your Supabase project
2. Go to **SQL Editor** in the left sidebar
3. Copy the contents of `backend/schema.sql`
4. Paste into SQL editor and click **Run**
5. Verify tables were created (check **Table Editor**)

### 2.3 Get API Credentials

1. Go to **Settings** → **API** in your Supabase dashboard
2. Copy the following values:
   - Project URL (e.g., `https://xxx.supabase.co`)
   - `anon` public key
   - `service_role` secret key (click "Reveal" to see it)

## Step 3: Set Up Redis

### Option A: Local Redis (Recommended for Development)

```bash
# macOS (using Homebrew)
brew install redis
brew services start redis

# Ubuntu/Debian
sudo apt-get install redis-server
sudo systemctl start redis

# Verify Redis is running
redis-cli ping
# Should respond with "PONG"
```

### Option B: Cloud Redis (Upstash - Free Tier)

1. Go to [https://upstash.com](https://upstash.com)
2. Create account and new Redis database
3. Copy the Redis URL (e.g., `redis://default:xxx@xxx.upstash.io:6379`)

## Step 4: Configure Environment Variables

### Backend Configuration

```bash
cd backend

# Copy example env file
cp .env.example .env

# Edit .env with your credentials
nano .env
```

Update `backend/.env` with your actual credentials:

```env
# Supabase Configuration
SUPABASE_URL=https://YOUR-PROJECT.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Redis Configuration
REDIS_URL=redis://localhost:6379
# OR for Upstash: redis://default:password@endpoint:6379

# Arcjet Security (OPTIONAL - Leave empty for development)
ARCJET_KEY=

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Authentication
JWT_SECRET=your-random-secret-key-here
JWT_EXPIRES_IN=7d

# CORS
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

### Frontend Configuration

```bash
cd ../frontend

# Copy example env file
cp .env.example .env

# Edit .env
nano .env
```

Update `frontend/.env`:

```env
# WebSocket URL
VITE_WS_URL=ws://localhost:5000/ws

# API URL
VITE_API_URL=http://localhost:5000/api
```

## Step 5: Seed Database with Sample Data

```bash
cd backend
npm run seed
```

You should see output like:
```
🌱 Starting database seeding...
✅ Seeded 6 teams
✅ Seeded 3 matches
✅ Seeded 4 commentary entries
🎉 Database seeding completed successfully!
```

**Save the Match IDs** shown in the output - you'll use these for testing.

## Step 6: Start the Servers

### Terminal 1: Start Backend

```bash
cd backend
npm run dev
```

You should see:
```
✅ Supabase client initialized
✅ Redis: Connected and ready
✅ WebSocket server initialized with Redis pub/sub
✅ Arcjet security initialized

╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🚀 Sports Realtime Broadcast Engine                    ║
║                                                           ║
║   Server running on: http://localhost:5000               ║
║   WebSocket endpoint: ws://localhost:5000/ws             ║
║   Environment: development                                ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
```

### Terminal 2: Start Frontend

```bash
cd frontend
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

## Step 7: Test the System

### 7.1 Open the Application

1. Open browser to **http://localhost:5173**
2. You should see the live scoreboard with seeded matches
3. Check browser console - should see: `✅ WebSocket connected`

### 7.2 Test Admin Login

1. Click **"Admin Login"** in top-right
2. Use credentials:
   - Username: `admin`
   - Password: `admin123`
3. Click **Login**
4. You should be redirected to the admin panel

### 7.3 Test Real-Time Broadcasting

**In one browser window (Admin Panel):**

1. Select a live match from the dropdown
2. Update the score (e.g., increase home score by 1)
3. Click **"🚀 Update & Broadcast"**
4. Should see success message

**In another browser window (Public Scoreboard):**

1. Open **http://localhost:5173** in a new window/tab
2. The score should update **instantly** (within 1 second)
3. No page refresh needed

**Test Commentary:**

1. In admin panel, add commentary:
   - Text: "Test commentary - SIX!"
   - Event Type: "six"
   - Mark as highlight: ✓
2. Click **"💬 Add & Broadcast Commentary"**
3. Click the match card in public scoreboard
4. Commentary should appear at the top of the feed

### 7.4 Test Multiple Clients

1. Open the public scoreboard in 5+ browser tabs
2. Update score from admin panel
3. **All tabs should update simultaneously**
4. This demonstrates the broadcast capability

## Step 8: Verify WebSocket Connection

### Browser Developer Tools

1. Open DevTools (F12 or Cmd+Option+I)
2. Go to **Network** tab
3. Filter by **WS** (WebSocket)
4. You should see an active WebSocket connection to `ws://localhost:5000/ws`
5. Click on it to see messages being sent/received

### Health Check Endpoint

Open **http://localhost:5000/health** in browser. You should see:

```json
{
  "status": "healthy",
  "timestamp": "2026-02-15T...",
  "uptime": 123.45,
  "websocket": {
    "totalClients": 2,
    "totalRooms": 1,
    "rooms": [
      {
        "roomId": "match:xxx-xxx-xxx",
        "clientCount": 2
      }
    ]
  }
}
```

## Troubleshooting

### Redis Connection Failed

**Error:** `❌ Redis Error: connect ECONNREFUSED`

**Solution:**
```bash
# Check if Redis is running
redis-cli ping

# If not, start Redis
brew services start redis  # macOS
sudo systemctl start redis # Linux
```

### Supabase Connection Failed

**Error:** `Missing Supabase credentials`

**Solution:**
- Verify `SUPABASE_URL` and keys are correct in `backend/.env`
- Make sure there are no extra spaces or quotes
- Check Supabase dashboard for correct values

### WebSocket Not Connecting

**Error:** `❌ WebSocket disconnected`

**Solution:**
- Verify backend server is running on port 5000
- Check `VITE_WS_URL` in `frontend/.env` is correct
- Check browser console for detailed error messages
- Try clearing browser cache

### Port Already in Use

**Error:** `EADDRINUSE: address already in use :::5000`

**Solution:**
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>

# Or change port in backend/.env
PORT=5001
```

### Zod Validation Errors

**Error:** `Validation failed` when updating score

**Solution:**
- Ensure all required fields are filled
- Check score values are positive integers
- Verify matchId is a valid UUID

### Arcjet Rate Limiting

**Error:** `Too many requests`

**Solution:**
- This is expected when testing rapidly
- Wait 1 minute for rate limit to reset
- Or remove `ARCJET_KEY` from `.env` to disable (development only)

## Optional: Arcjet Security Setup

Arcjet provides DDoS protection, rate limiting, and bot detection.

1. Sign up at [https://arcjet.com](https://arcjet.com)
2. Create a new site/application
3. Copy your API key
4. Add to `backend/.env`:
   ```env
   ARCJET_KEY=ajkey_your_key_here
   ```
5. Restart backend server

**Note:** Arcjet is optional for development. The system works without it, but won't have production-grade security features.

## Next Steps

### Production Deployment

See [README.md](README.md) for deployment instructions to:
- Railway / Render (backend)
- Vercel / Netlify (frontend)
- Redis Cloud / Upstash (Redis)

### Load Testing

Test with 1000+ concurrent connections:

```bash
npm install -g artillery

artillery quick --count 1000 --num 10 ws://localhost:5000/ws
```

### Monitoring

- Backend health: `http://localhost:5000/health`
- WebSocket stats: Check `totalClients` and `totalRooms`
- Redis: `redis-cli INFO stats`

## Support

If you encounter issues:

1. Check the **Troubleshooting** section above
2. Verify all environment variables are set correctly
3. Check backend and frontend console logs for errors
4. Ensure Redis and Supabase are accessible

## Success Checklist

- ✅ Backend server running on port 5000
- ✅ Frontend running on port 5173
- ✅ Redis connected (check backend logs)
- ✅ Supabase connected (check backend logs)
- ✅ WebSocket connected (check browser console)
- ✅ Database seeded with sample matches
- ✅ Admin login works (admin/admin123)
- ✅ Score updates broadcast in real-time
- ✅ Commentary appears instantly
- ✅ Multiple browser tabs update simultaneously

Congratulations! Your real-time sports broadcast engine is now running! 🎉
