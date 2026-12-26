// The small database of the site, on Supabase. It only answers the few requests written in database/*.sql.

import { DATABASE } from './config.js';

// "keepalive" lets a request finish after the page is closed.
export async function call(name, details, keepalive = false) {
  const response = await fetch(`${DATABASE.url}/rest/v1/rpc/${name}`, {
    method: 'POST', headers: { apikey: DATABASE.key, 'Content-Type': 'application/json' }, body: JSON.stringify(details),
    referrerPolicy: 'no-referrer', keepalive, signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`The database answered ${response.status}`);
  return response.status === 204 ? null : response.json();
}
