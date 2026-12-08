import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { assertLocalDatabase, testDatabaseUrl } from './lib/localDatabase.mjs';

// Load environment variables from .env.test if it exists
try {
  const envPath = path.resolve(process.cwd(), '.env.test');
  if (fs.existsSync(envPath)) {
    const envConfig = fs.readFileSync(envPath, 'utf-8');
    for (const line of envConfig.split('\n')) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const index = trimmed.indexOf('=');
        if (index !== -1) {
          const key = trimmed.substring(0, index).trim();
          const val = trimmed.substring(index + 1).trim();
          process.env[key] = val.replace(/^["']|["']$/g, '');
        }
      }
    }
  }
} catch (e) {
  console.warn('[setup-test-db] Warning: Failed to load .env.test:', e.message);
}

const { Client } = pg;

// Helper to mask password in connection string for safe logging
function maskPassword(connStr) {
  if (!connStr) return '';
  try {
    const url = new URL(connStr);
    if (url.password) {
      url.password = '********';
    }
    return url.toString();
  } catch {
    return connStr.replace(/:([^:@]+)@/, ':********@');
  }
}

async function main() {
  console.log('[setup-test-db] Starting database setup...');

  const connectionString = testDatabaseUrl(process.env);
  assertLocalDatabase(connectionString, 'empty the database');

  console.log(`[setup-test-db] Connecting to database: ${maskPassword(connectionString)}`);

  const client = new Client({ connectionString });
  await client.connect();

  try {
    // We exclude the static/lookup 'categories' table from truncation so taxonomy is preserved
    const tablesRes = await client.query(`
      SELECT tablename 
      FROM pg_tables 
      WHERE schemaname = 'public'
        AND tablename != 'categories'
    `);
    const tables = tablesRes.rows.map(row => row.tablename);

    await client.query('BEGIN');

    if (tables.length > 0) {
      console.log(`[setup-test-db] Truncating public tables: ${tables.join(', ')}`);
      // Use CASCADE to handle foreign key dependencies automatically
      const truncateQuery = `TRUNCATE TABLE ${tables.map(t => `public."${t}"`).join(', ')} CASCADE;`;
      await client.query(truncateQuery);
    } else {
      console.log('[setup-test-db] No public tables found to truncate.');
    }

    // 2. Clear auth.users (cascades to other auth tables like identities)
    console.log('[setup-test-db] Clearing auth.users...');
    await client.query('DELETE FROM auth.users;');

    // 3. Seeding data: fixed test accounts, then randomly generated songs.
    // The real song collection lives in the sibling repository
    // sacred-fire-songs-collection (seeds/03_*.sql .. 10_*.sql) and is no
    // longer loaded here.
    const seedsDir = path.join(process.cwd(), 'supabase', 'seeds');
    if (!fs.existsSync(seedsDir)) {
      throw new Error(`Seeds directory not found at: ${seedsDir}`);
    }

    for (const file of ['01_auth_users.sql', '02_profiles.sql']) {
      console.log(`[setup-test-db] Executing seed: ${file}`);
      const sql = fs.readFileSync(path.join(seedsDir, file), 'utf8');
      await client.query(sql);
    }

    // The seed SQL hashes the public local-dev password. When a password is
    // provided, use it instead.
    const testPassword = process.env.NEXT_PUBLIC_DEV_TEST_PASSWORD;
    if (testPassword) {
      console.log('[setup-test-db] Setting seeded account passwords from NEXT_PUBLIC_DEV_TEST_PASSWORD');
      await client.query(
        "UPDATE auth.users SET encrypted_password = extensions.crypt($1, extensions.gen_salt('bf'));",
        [testPassword],
      );
    }

    const { seedRandomData } = await import('./random-seeder.mjs');
    const songsCount = process.env.E2E_RANDOM_SONGS_COUNT ? parseInt(process.env.E2E_RANDOM_SONGS_COUNT, 10) : 80;
    await seedRandomData(client, songsCount);

    await client.query('COMMIT');
    console.log('[setup-test-db] Database setup and seeding completed successfully!');
  } catch (error) {
    console.error('[setup-test-db] Error during database setup, rolling back transactions:', error);
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      console.error('[setup-test-db] Error during transaction rollback:', rollbackError);
    }
    process.exit(1);
  } finally {
    await client.end();
  }
}

main().catch(err => {
  console.error(`[setup-test-db] ${err.message}`);
  process.exit(1);
});
