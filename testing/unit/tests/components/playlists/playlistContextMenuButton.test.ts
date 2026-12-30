// UX v2 (#375): the ⋯ button of a playlist row. Source-level check.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (file: string) => readFileSync(join(process.cwd(), file), 'utf8');

describe('the playlist menu button', () => {
  it('the playlist menu button is a 44 px target without palette colours', () => {
    const trigger = read('components/playlists/PlaylistContextMenu.tsx').match(/ref=\{triggerRef\}[\s\S]*?className="([^"]*)"/)?.[1] ?? '';
    expect(trigger).toContain('size-tap');
    expect(trigger).not.toMatch(/gray/);
  });
});
