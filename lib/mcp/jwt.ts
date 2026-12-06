export const PAT_JWT_MAX_TTL_SECONDS = 0;

export type MintPatSessionJwtInput = {
  ownerId: string;
  tokenId: string;
  scopes: readonly string[];
  secret: string;
  nowSeconds?: number;
  ttlSeconds?: number;
};

export function mintPatSessionJwt(_input: MintPatSessionJwtInput): string {
  return 'e30.e30.';
}
