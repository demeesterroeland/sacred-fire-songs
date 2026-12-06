import { parse } from 'yaml';

type ComposeFile = { services?: Record<string, { environment?: string[] | Record<string, unknown> }> };

/** The environment of one compose service as [name, value] pairs (list and map notation). */
export function serviceEnvironment(composeText: string, service: string): [string, string][] {
  const definition = (parse(composeText, { merge: true }) as ComposeFile).services?.[service];
  if (!definition) throw new Error(`service ${service} not found in the compose file`);
  const environment = definition.environment ?? [];
  if (!Array.isArray(environment)) {
    return Object.entries(environment).map(([name, value]) => [name, String(value ?? '')]);
  }
  return environment.map((entry) => {
    const at = entry.indexOf('=');
    return at < 0 ? [entry, ''] : [entry.slice(0, at), entry.slice(at + 1)];
  });
}

/**
 * True when the whole value is one variable reference that can never yield a literal: `$VAR`,
 * `${VAR}`, `${VAR:?message}`, or `${VAR:-fallback}` / `${VAR-fallback}` whose fallback is empty or
 * such a reference itself.
 */
export function isPureReference(value: string): boolean {
  if (/^\$\w+$/.test(value) || /^\$\{\w+(:?\?[^${}]*)?\}$/.test(value)) return true;
  const fallback = /^\$\{\w+:?-(.*)\}$/.exec(value)?.[1];
  return fallback !== undefined && (fallback === '' || isPureReference(fallback));
}

/** JWT secrets of the app service that carry (or fall back to) a literal value, as `app: NAME=value`. */
export function literalJwtSecrets(composeText: string): string[] {
  return serviceEnvironment(composeText, 'app')
    .filter(([name, value]) => name.endsWith('JWT_SECRET') && !isPureReference(value))
    .map(([name, value]) => `app: ${name}=${value}`);
}
