// The one check that a script only changes a database on this machine (#877).
import pg from 'pg';

export const LOCAL_DATABASE_URL = 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

const LOCAL_HOSTS = ['127.0.0.1', 'localhost', '::1'];

/** The host pg connects to. Ask pg itself: `?host=` and PGHOST can name another host than the address seems to. */
function databaseHost(connectionString) {
  try {
    return new pg.Client({ connectionString }).host;
  } catch {
    // Not the original error: it can hold the whole address, with the password.
    throw new Error('The database address is not valid.');
  }
}

/** Throws unless the database is on this machine. `action` completes "Refusing to …". */
export function assertLocalDatabase(connectionString, action = 'change this database') {
  const host = databaseHost(connectionString);
  if (!LOCAL_HOSTS.includes(String(host).toLowerCase())) {
    throw new Error(`Refusing to ${action}: ${host} is not local. Only 127.0.0.1, localhost and ::1 are allowed.`);
  }
}

/** The database that the settings name. */
export function testDatabaseUrl(env) {
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
  let connectionString = env.DATABASE_URL;

  if (!connectionString) {
    if (supabaseUrl) {
      if (supabaseUrl.includes('127.0.0.1') || supabaseUrl.includes('localhost') || supabaseUrl.includes('192.168.')) {
        connectionString = LOCAL_DATABASE_URL;
      } else {
        const match = supabaseUrl.match(/https:\/\/(.*?)\.supabase\.co/);
        if (match && match[1]) {
          const projectId = match[1];
          const dbHost = env.SUPABASE_DB_HOST || 'aws-1-eu-west-1.pooler.supabase.com';
          if (!env.SUPABASE_DB_PASSWORD) {
            throw new Error('SUPABASE_DB_PASSWORD environment variable is required for remote database setup.');
          }
          const encodedPassword = encodeURIComponent(env.SUPABASE_DB_PASSWORD);
          connectionString = `postgresql://postgres.${projectId}:${encodedPassword}@${dbHost}:5432/postgres`;
        } else {
          throw new Error(`Could not parse project ID from NEXT_PUBLIC_SUPABASE_URL: ${supabaseUrl}`);
        }
      }
    } else {
      // Default to local Supabase
      connectionString = LOCAL_DATABASE_URL;
    }
  }

  return connectionString;
}
