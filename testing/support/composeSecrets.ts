import { parse } from 'yaml';

/** List (`- NAME=value`) or map (`NAME: value`) notation, as compose accepts for `environment` and `build.args`. */
type Variables = string[] | Record<string, unknown>;
type Service = { environment?: Variables; build?: string | { args?: Variables } };

const services = (composeText: string): Record<string, Service> =>
  (parse(composeText, { merge: true }) as { services?: Record<string, Service> }).services ?? {};

/** Name and value; null is a pass-through entry (`- NAME` or `NAME:`), which takes the value of the caller's shell. */
type Variable = [name: string, value: string | null];

function variables(entries: Variables | null | undefined): Variable[] {
  if (!Array.isArray(entries)) {
    return Object.entries(entries ?? {}).map(([name, value]) => [name, value == null ? null : String(value)]);
  }
  return entries.map((entry) => {
    const at = entry.indexOf('=');
    return at < 0 ? [entry, null] : [entry.slice(0, at), entry.slice(at + 1)];
  });
}

/** The environment of one compose service as [name, value] pairs. */
export function serviceEnvironment(composeText: string, service: string): Variable[] {
  const definition = services(composeText)[service];
  if (!definition) throw new Error(`service ${service} not found in the compose file`);
  return variables(definition.environment);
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

/**
 * Every variable whose name contains JWT_SECRET and that carries (or falls back to) a literal value, in the
 * environment (`service: NAME=value`) or the build arguments (`service build.args: NAME=value`) of any service.
 */
export function literalJwtSecrets(composeText: string): string[] {
  return Object.entries(services(composeText)).flatMap(([service, { environment, build }]) => {
    const places: [string, Variable[]][] = [
      [service, variables(environment)],
      [`${service} build.args`, variables(typeof build === 'object' ? build?.args : undefined)],
    ];
    return places.flatMap(([place, entries]) =>
      entries
        .filter(([name, value]) => name.includes('JWT_SECRET') && value !== null && !isPureReference(value))
        .map(([name, value]) => `${place}: ${name}=${value}`)
    );
  });
}
