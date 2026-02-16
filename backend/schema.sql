-- Real-Time Sports Broadcast Engine Database Schema
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Teams Table
CREATE TABLE IF NOT EXISTS teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) UNIQUE NOT NULL,
  logo_url TEXT,
  sport VARCHAR(50) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Matches Table
CREATE TABLE IF NOT EXISTS matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  home_team VARCHAR(255) NOT NULL,
  away_team VARCHAR(255) NOT NULL,
  sport VARCHAR(50) NOT NULL CHECK (sport IN ('cricket', 'football', 'basketball', 'tennis')),
  status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'live', 'finished')),
  home_score INTEGER DEFAULT 0 CHECK (home_score >= 0),
  away_score INTEGER DEFAULT 0 CHECK (away_score >= 0),
  current_over VARCHAR(20),
  venue VARCHAR(255),
  start_time TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Commentary Table
CREATE TABLE IF NOT EXISTS commentary (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  event_type VARCHAR(50) NOT NULL CHECK (event_type IN ('wicket', 'goal', 'boundary', 'six', 'four', 'out', 'penalty', 'corner', 'general')),
  text TEXT NOT NULL,
  over VARCHAR(20),
  runs INTEGER CHECK (runs IS NULL OR runs >= 0),
  is_highlight BOOLEAN DEFAULT false
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_matches_status ON matches(status);
CREATE INDEX IF NOT EXISTS idx_matches_sport ON matches(sport);
CREATE INDEX IF NOT EXISTS idx_matches_start_time ON matches(start_time DESC);
CREATE INDEX IF NOT EXISTS idx_commentary_match_timestamp ON commentary(match_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_commentary_highlights ON commentary(match_id, is_highlight) WHERE is_highlight = true;

-- Update timestamp trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply update trigger to matches
DROP TRIGGER IF EXISTS update_matches_updated_at ON matches;
CREATE TRIGGER update_matches_updated_at
    BEFORE UPDATE ON matches
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Apply update trigger to teams
DROP TRIGGER IF EXISTS update_teams_updated_at ON teams;
CREATE TRIGGER update_teams_updated_at
    BEFORE UPDATE ON teams
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Sample Data (Optional - for quick testing)
-- You can run the seed.js script instead for more complete data

INSERT INTO teams (name, sport, logo_url) VALUES
('Mumbai Indians', 'cricket', 'https://example.com/logos/mi.png'),
('Chennai Super Kings', 'cricket', 'https://example.com/logos/csk.png'),
('Royal Challengers Bangalore', 'cricket', 'https://example.com/logos/rcb.png'),
('Delhi Capitals', 'cricket', 'https://example.com/logos/dc.png'),
('Manchester United', 'football', 'https://example.com/logos/mufc.png'),
('Liverpool FC', 'football', 'https://example.com/logos/lfc.png')
ON CONFLICT (name) DO NOTHING;

-- Grant permissions (adjust based on your Supabase setup)
-- For development, you might want to allow public access
-- In production, set up proper Row Level Security (RLS)

-- Example RLS policies (commented out - enable in production)
-- ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE commentary ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE teams ENABLE ROW LEVEL SECURITY;

-- Allow public read access to matches
-- CREATE POLICY "Public read access to matches" ON matches FOR SELECT USING (true);
-- Allow public read access to commentary
-- CREATE POLICY "Public read access to commentary" ON commentary FOR SELECT USING (true);
-- Allow public read access to teams
-- CREATE POLICY "Public read access to teams" ON teams FOR SELECT USING (true);
