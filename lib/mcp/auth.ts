import type { SupabaseClient } from '@supabase/supabase-js';
import type { RateLimiter } from './rateLimit';
import type { PatScope } from './scopes';

export type PatLookup = { tokenId: string; ownerId: string; scopes: string[] };

export type McpAuthDeps = {
  resolvePat(tokenHash: string): Promise<PatLookup | null>;
  createTokenClient(jwt: string): SupabaseClient;
  createAnonymousClient(): SupabaseClient;
  jwtSecret: string | undefined;
  limiters: { token: RateLimiter; anonymous: RateLimiter; failedAuth: RateLimiter };
};

export type McpCaller =
  | { kind: 'token'; tokenId: string; ownerId: string; scopes: PatScope[]; supabase: SupabaseClient }
  | { kind: 'anonymous'; clientIp: string; supabase: SupabaseClient };

export function clientIpFromHeaders(_headers: Headers): string {
  return '';
}

export async function authenticateMcpRequest(_request: Request, deps: McpAuthDeps): Promise<McpCaller> {
  return { kind: 'anonymous', clientIp: '', supabase: deps.createAnonymousClient() };
}
