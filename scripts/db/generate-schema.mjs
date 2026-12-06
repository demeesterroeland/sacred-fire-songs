#!/usr/bin/env node
/**
 * Generates docs/design/db-schema.sql from supabase/migrations/ (#821). Needs Docker; takes about a minute.
 *
 * Usage: node scripts/db/generate-schema.mjs [--check] [--out <file>]
 *   --check        write nothing; exit 1 with the difference when the committed file is not what the migrations build
 *   --out <file>   write the file elsewhere (default: docs/design/db-schema.sql)
 * Environment: SUPABASE_BIN   Supabase CLI to use (default: the one in node_modules, else `supabase` on the PATH)
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateSchemaTexts } from './lib/generateSchema.mjs';
import { compareSchemaText, SCHEMA_FILE } from './lib/throwawayStack.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

function parseArgs(argv) {
  const opts = { check: false, out: join(ROOT, SCHEMA_FILE) };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--check') opts.check = true;
    else if (argv[i] === '--out') opts.out = resolve(argv[++i] ?? '');
    else throw new Error(`Unknown option: ${argv[i]}`);
  }
  return opts;
}

async function main() {
  const { check, out } = parseArgs(process.argv.slice(2));
  const [text] = await generateSchemaTexts();

  if (!check) {
    writeFileSync(out, text);
    console.error(`[db:schema] wrote ${out} (${text.split('\n').length - 1} lines)`);
    return;
  }
  const result = compareSchemaText(existsSync(out) ? readFileSync(out, 'utf8') : '', text);
  if (result.same) {
    console.error(`[db:schema] ${SCHEMA_FILE} matches the migrations`);
    return;
  }
  process.stderr.write(result.message);
  process.exit(1);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(err.exitCode ?? 1);
});
