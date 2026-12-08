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
