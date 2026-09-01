import { neon } from '@neondatabase/serverless';

const databaseUrl = process.env.DATABASE_URL || "postgresql://neondb_owner:npg_klG3uL1szaTV@ep-floral-breeze-az9okp9s-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

async function testConnection() {
  console.log('Connecting to Neon DB:', databaseUrl.split('@')[1] || databaseUrl);
  const sql = neon(databaseUrl);

  // Initialize table
  await sql`
    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      brief TEXT NOT NULL,
      budget TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `;
  console.log('✓ Table `leads` created / verified on Neon Postgres DB!');

  // Test insert
  const testId = `neon-${Date.now().toString(36)}`;
  await sql`
    INSERT INTO leads (id, name, email, brief, budget, status)
    VALUES (${testId}, 'Neon Verification Client', 'neon@test.com', 'Testing live Neon DB connection', '₹15,000 - ₹20,000 (Negotiable)', 'New')
  `;
  console.log('✓ Test row inserted into Neon DB!');

  // Query table
  const rows = await sql`SELECT * FROM leads ORDER BY created_at DESC LIMIT 5`;
  console.log('✓ Queried Neon DB rows count:', rows.length);
  console.log('Latest Lead from Neon DB:', rows[0]);

  console.log('\n🎉 NEON DB CONNECTION & QUERIES TEST PASSED 100%!');
}

testConnection().catch(err => {
  console.error('❌ Neon DB Connection Error:', err);
  process.exit(1);
});
