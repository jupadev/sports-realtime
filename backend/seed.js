import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables
config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
);

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...\n');

    // Load sample data
    const dataPath = join(__dirname, 'data.json');
    const rawData = readFileSync(dataPath, 'utf-8');
    const data = JSON.parse(rawData);

    // 1. Seed Teams
    console.log('📋 Seeding teams...');
    const { data: teams, error: teamsError } = await supabase
      .from('teams')
      .upsert(data.teams, { onConflict: 'name' })
      .select();

    if (teamsError) {
      console.error('Error seeding teams:', teamsError);
      throw teamsError;
    }
    console.log(`✅ Seeded ${teams?.length || 0} teams\n`);

    // 2. Seed Matches
    console.log('🏏 Seeding matches...');
    const { data: matches, error: matchesError } = await supabase
      .from('matches')
      .insert(data.matches)
      .select();

    if (matchesError) {
      console.error('Error seeding matches:', matchesError);
      throw matchesError;
    }
    console.log(`✅ Seeded ${matches?.length || 0} matches\n`);

    // 3. Seed Commentary (link to first match)
    if (matches && matches.length > 0) {
      console.log('💬 Seeding commentary...');

      // Get the live cricket match and football match
      const cricketMatch = matches.find(m => m.sport === 'cricket' && m.status === 'live');
      const footballMatch = matches.find(m => m.sport === 'football' && m.status === 'live');

      const commentaryData = [];

      // Add cricket commentary
      if (cricketMatch) {
        data.commentary
          .filter(c => c.event_type !== 'goal')
          .forEach(c => {
            commentaryData.push({
              match_id: cricketMatch.id,
              ...c
            });
          });
      }

      // Add football commentary
      if (footballMatch) {
        data.commentary
          .filter(c => c.event_type === 'goal')
          .forEach(c => {
            commentaryData.push({
              match_id: footballMatch.id,
              ...c
            });
          });
      }

      const { data: commentary, error: commentaryError } = await supabase
        .from('commentary')
        .insert(commentaryData)
        .select();

      if (commentaryError) {
        console.error('Error seeding commentary:', commentaryError);
        throw commentaryError;
      }
      console.log(`✅ Seeded ${commentary?.length || 0} commentary entries\n`);
    }

    // Display seeded data summary
    console.log('🎉 Database seeding completed successfully!\n');
    console.log('Summary:');
    console.log(`  - Teams: ${teams?.length || 0}`);
    console.log(`  - Matches: ${matches?.length || 0}`);
    console.log(`  - Commentary entries: ${data.commentary.length}\n`);

    // Display match IDs for testing
    if (matches && matches.length > 0) {
      console.log('🔑 Match IDs for testing:');
      matches.forEach((match, index) => {
        console.log(`  ${index + 1}. ${match.home_team} vs ${match.away_team}`);
        console.log(`     ID: ${match.id}`);
        console.log(`     Status: ${match.status}`);
        console.log(`     Sport: ${match.sport}\n`);
      });
    }

  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
}

// Run seeding
seedDatabase()
  .then(() => {
    console.log('✅ Seeding process completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
