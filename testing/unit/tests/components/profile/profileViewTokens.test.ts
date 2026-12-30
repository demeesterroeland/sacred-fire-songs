// UX v2 (#375): the profile view uses design tokens that exist. Source-level check.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (file: string) => readFileSync(join(process.cwd(), file), 'utf8');

describe('the profile view', () => {
  it('only tokens that exist', () => {
    expect(read('components/profile/UserProfileView.tsx')).not.toContain('surface-3');
  });
});
