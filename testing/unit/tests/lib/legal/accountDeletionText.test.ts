// Story 3.6.14 (#912): the privacy page says what happens when an account is deleted.
import { describe, expect, it } from 'vitest';
import { DICTIONARIES, SUPPORTED_LOCALES } from '@/lib/i18n';
import { PRIVACY_SECTIONS } from '@/lib/legal/sections';

const choices = (locale: (typeof SUPPORTED_LOCALES)[number]) =>
  PRIVACY_SECTIONS.find((s) => s.id === 'choices')!.paragraphKeys.map((key) => (DICTIONARIES[locale] as Record<string, string>)[key]);

describe('privacy text about deleting an account', () => {
  it('names the 14 days, what stays, what goes and the backups', () => {
    const text = choices('en').join(' ');
    expect(text).not.toContain('not available yet');
    for (const part of ['14 days', 'without your name', 'recordings you uploaded', 'Backups']) expect(text).toContain(part);
  });

  it.each(SUPPORTED_LOCALES.map((l) => [l]))('has the paragraph in %s', (locale) => {
    expect(choices(locale)).toHaveLength(3);
    expect(choices(locale)[2]).toContain('14');
  });
});
