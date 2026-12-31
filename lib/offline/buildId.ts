import { readFile } from 'node:fs/promises';
import path from 'node:path';

/** The id `next build` gave the running build; null in development. */
export async function readBuildId(
  root: string = process.cwd(),
  env: string | undefined = process.env.NODE_ENV
): Promise<string | null> {
  if (env === 'development') return null;
  try {
    return (await readFile(path.join(/* turbopackIgnore: true */ root, '.next', 'BUILD_ID'), 'utf8')).trim() || null;
  } catch {
    return null;
  }
}
