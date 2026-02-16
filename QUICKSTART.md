# Quick Start Guide - 5 Minutes to Running

Get the sports broadcast engine running in 5 minutes.

## Prerequisites

- Node.js 18+ installed
- Redis running locally OR Upstash account
- Supabase account

## Step 1: Install (1 minute)

```bash
cd sports-realtime

# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

## Step 2: Supabase Setup (2 minutes)

1. Create project at [supabase.com](https://supabase.com)
2. Go to SQL Editor
3. Copy + paste + run: `backend/schema.sql`
4. Get credentials: Settings → API
   - Copy: Project URL, anon key, service_role key

## Step 3: Configure (1 minute)

**Backend** (`backend/.env`):
```env
SUPABASE_URL=https://YOUR-PROJECT.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-random-secret
```

**Frontend** (`frontend/.env`):
```env
VITE_WS_URL=ws://localhost:5000/ws
VITE_API_URL=http://localhost:5000/api
```

## Step 4: Seed Database (30 seconds)

```bash
cd backend
npm run seed
```

## Step 5: Start (30 seconds)

**Terminal 1:**
```bash
cd backend
npm run dev
```

**Terminal 2:**
```bash
cd frontend
npm run dev
```

## Step 6: Test

1. Open: http://localhost:5173
2. Login: http://localhost:5173/admin (admin/admin123)
3. Update a score → Watch it broadcast instantly!

## Redis Options

### Local (Recommended)
```bash
# macOS
brew install redis && brew services start redis

# Ubuntu
sudo apt install redis-server && sudo systemctl start redis
```

### Cloud (Upstash - Free)
1. Create account: [upstash.com](https://upstash.com)
2. Create Redis database
3. Copy Redis URL to `backend/.env`

## Troubleshooting

**Port in use?**
```bash
# Change backend port
# In backend/.env: PORT=5001
```

**Redis not connecting?**
```bash
# Test Redis
redis-cli ping  # Should return "PONG"
```

**WebSocket not connecting?**
- Check backend is running on port 5000
- Verify `VITE_WS_URL` in `frontend/.env`

## What Next?

- Read [SETUP.md](SETUP.md) for detailed setup
- Check [API_REFERENCE.md](API_REFERENCE.md) for API docs
- See [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md) for architecture

## Test Checklist

- ✅ Backend starts without errors
- ✅ Frontend loads at http://localhost:5173
- ✅ WebSocket connects (check browser console)
- ✅ Admin login works (admin/admin123)
- ✅ Score update broadcasts to public scoreboard
- ✅ Multiple browser tabs update simultaneously

## Default Credentials

**Admin Login:**
- Username: `admin`
- Password: `admin123`

**Note:** Change these in production! See `backend/src/routes/authRoutes.js`

---

**Need help?** See [SETUP.md](SETUP.md) troubleshooting section.
