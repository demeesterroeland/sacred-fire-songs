import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Story 8.1.3 (#709) review: the app signs personal access token sessions with SUPABASE_JWT_SECRET.
 * A hard-coded fallback (such as the public Supabase demo secret) would let anyone who knows it mint
 * valid sessions for any user. Unset must stay unset, so the token bridge answers 503.
 */
const compose = readFileSync(join(process.cwd(), 'docker-compose.yml'), 'utf8');
const envExample = readFileSync(join(process.cwd(), '.env.example'), 'utf8');

/** The `environment:` list entries of one compose service, as `NAME=value` strings. */
function serviceEnvironment(service: string): string[] {
  const block = compose.split(/^ {2}(?=[a-z][\w-]*:\s*$)/m).find((part) => part.startsWith(`${service}:`));
  if (!block) throw new Error(`service ${service} not found in docker-compose.yml`);
  return [...block.matchAll(/^\s+-\s+([A-Z0-9_]+=.*)$/gm)].map((match) => match[1].trim());
}

/** Literal fallback values in `${VAR:-literal}` / `${VAR-literal}` (nested `${...}` fallbacks are not literals). */
function literalFallbacks(value: string): string[] {
  return [...value.matchAll(/:?-([^$}][^}]*)\}/g)].map((match) => match[1]);
}

describe('docker-compose.yml app secrets (#709)', () => {
  it('passes SUPABASE_JWT_SECRET to the app', () => {
    expect(serviceEnvironment('app').some((entry) => entry.startsWith('SUPABASE_JWT_SECRET='))).toBe(true);
  });

  it('never hard-codes a JWT secret value for the app', () => {
    const secrets = serviceEnvironment('app').filter((entry) => /^[A-Z0-9_]*JWT_SECRET=/.test(entry));
    expect(secrets.length).toBeGreaterThan(0);
    for (const entry of secrets) expect(literalFallbacks(entry), entry).toEqual([]);
  });

  it('.env.example does not set SUPABASE_JWT_SECRET, so it can never override a rotated JWT_SECRET', () => {
    expect(envExample).not.toMatch(/^\s*SUPABASE_JWT_SECRET\s*=/m);
    expect(envExample).toMatch(/^#\s*SUPABASE_JWT_SECRET=/m);
  });
});
