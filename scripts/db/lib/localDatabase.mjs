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

/**
 * The database that the test setup empties: DATABASE_URL, or else the local stack. A Supabase URL elsewhere without
 * DATABASE_URL is a mistake in the settings: the app would use one database and the setup would empty another.
 */
export function testDatabaseUrl(env) {
  if (env.DATABASE_URL) return env.DATABASE_URL;
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
  if (supabaseUrl && !LOCAL_HOSTS.includes(URL.parse(supabaseUrl)?.hostname.replace(/^\[|\]$/g, ''))) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL is not local. The setup only empties a local database: use the local stack, name a local ' +
        'database in DATABASE_URL, or skip the setup with E2E_REUSE_DB=1.',
    );
  }
  return LOCAL_DATABASE_URL;
}
