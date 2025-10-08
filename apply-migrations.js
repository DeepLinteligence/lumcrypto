const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabaseUrl = 'https://aapcyeachiqupkpgyulj.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhcGN5ZWFjaGlxdXBrcGd5dWxqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1OTc0NjU1MCwiZXhwIjoyMDc1MzIyNTUwfQ.XP_j_Sl0AcXqp2lF_KS1d-HZxBAoJfDJ_rE0SFxjGaU';

const supabase = createClient(supabaseUrl, supabaseKey);

async function applyMigrations() {
  console.log('Connecting to Supabase...');
  
  const migrationsDir = path.join(__dirname, 'supabase', 'migrations');
  const files = fs.readdirSync(migrationsDir).sort();
  
  for (const file of files) {
    if (!file.endsWith('.sql')) continue;
    
    console.log(`\nApplying migration: ${file}`);
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    
    const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });
    
    if (error) {
      console.error(`Error in ${file}:`, error);
    } else {
      console.log(`✓ Successfully applied ${file}`);
    }
  }
  
  console.log('\n✅ All migrations complete!');
}

applyMigrations().catch(console.error);
