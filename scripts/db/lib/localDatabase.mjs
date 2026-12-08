// The one check that a script only changes a database on this machine (#877).
import pg from 'pg';

export const LOCAL_DATABASE_URL = 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

const LOCAL_HOSTS = ['127.0.0.1', 'localhost', '::1'];

/** The host pg connects to. Ask pg itself: `?host=` and PGHOST can name another host than the address seems to. */
function databaseHost(config) {
  try {
    return new pg.Client(config).host;
  } catch {
    // Not the original error: it can hold the whole address, with the password.
    throw new Error('The database address is not valid.');
  }
}

function checkHost(config, action) {
  const host = databaseHost(config);
  if (!LOCAL_HOSTS.includes(String(host).toLowerCase())) {
    throw new Error(`Refusing to ${action}: ${host} is not local. Only 127.0.0.1, localhost and ::1 are allowed.`);
  }
}

/** Throws unless the database is on this machine. `action` completes "Refusing to …". */
export function assertLocalDatabase(connectionString, action = 'change this database') {
  checkHost({ connectionString }, action);
}

/**
 * A client, not yet connected, for a database on this machine. Scripts and tests make their clients here (#907).
 *
 * @param {import('pg').ClientConfig} config
 * @returns {import('pg').Client}
 */
export function localClient(config) {
  checkHost(config, 'connect to this database');
  return new pg.Client(config);
}

/**
 * The same for a pool: it has no connection until the first query.
 *
 * @param {import('pg').PoolConfig} config
 * @returns {import('pg').Pool}
 */
export function localPool(config) {
  checkHost(config, 'connect to this database');
  return new pg.Pool(config);
}

/** True when the host of this web address, such as a Supabase URL, is this machine. Not an address that only holds its name. */
export function isLocalUrl(url) {
  return LOCAL_HOSTS.includes(URL.parse(url)?.hostname.replace(/^\[|\]$/g, ''));
}

/**
 * The database that the test setup empties: DATABASE_URL, or else the local stack. A Supabase URL elsewhere without
 * DATABASE_URL is a mistake in the settings: the app would use one database and the setup would empty another.
 */
export function testDatabaseUrl(env) {
  if (env.DATABASE_URL) return env.DATABASE_URL;
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
  if (supabaseUrl && !isLocalUrl(supabaseUrl)) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL is not local. The setup only empties a local database: use the local stack, name a local ' +
        'database in DATABASE_URL, or skip the setup with E2E_REUSE_DB=1.',
    );
  }
  return LOCAL_DATABASE_URL;
}
