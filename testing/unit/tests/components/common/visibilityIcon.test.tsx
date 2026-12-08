// @vitest-environment jsdom
// UX v2 (#375): the lock and globe that say whether something is private or public.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { DICTIONARIES, SUPPORTED_LOCALES } from '@/lib/i18n';

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({ t: (k: string) => (DICTIONARIES.en as Record<string, string>)[k] ?? k }),
}));

import { VisibilityIcon } from '@/components/common/VisibilityIcon';

const read = (file: string) => readFileSync(join(process.cwd(), file), 'utf8');

afterEach(cleanup);

describe('lock and globe', () => {
  it.each([[false, 'Private'], [true, 'Public']] as const)('public=%s says "%s" to a screen reader and on hover', (isPublic, label) => {
    const { container } = render(<VisibilityIcon isPublic={isPublic} className="size-4" />);
    expect(screen.getByText(label).className).toContain('sr-only');
    expect(container.querySelector(`[title="${label}"]`)).toBeInstanceOf(Element);
  });

  // #488 owner review: playlist rows dropped their leading icon (the section headings say private or public).
  it.each(['app/songs/[id]/page.tsx'])('%s uses it', (file) => {
    expect(read(file)).toContain('<VisibilityIcon');
  });

  it('the label exists in every language', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const d = DICTIONARIES[locale] as Record<string, string>;
      expect(d['song.visibility.private'], locale).toMatch(/\S/);
      expect(d['song.visibility.public'], locale).toMatch(/\S/);
    }
  });
});
