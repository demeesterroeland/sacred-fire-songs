export type PatScope = 'songs:read' | 'library:read' | 'library:write' | 'songs:write';
export type ScopedCaller = { kind: 'token'; scopes: readonly string[] } | { kind: 'anonymous' };

export function hasScope(_caller: ScopedCaller, _scope: PatScope): boolean {
  return true;
}

export function requireScope(_caller: ScopedCaller, _scope: PatScope): void {}
