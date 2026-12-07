// Story 4.6.9 (#846): plain wording for the singer of a recording.
import { describe, expect, it } from 'vitest';
import { DICTIONARIES } from '@/lib/i18n';

const texts = DICTIONARIES.en as Record<string, string>;

describe('singer wording (English)', () => {
  it('uses no form of "attribution" anywhere a user can read it', () => {
    expect(Object.entries(texts).filter(([, text]) => /attribut/i.test(text))).toEqual([]);
  });

  it('uses the owner\'s words for the profile list, the toasts and the changed-meanwhile hint', () => {
    expect(texts['user.profile.attributedRecordings']).toBe('Recordings with this singer');
    expect(texts['user.profile.noAttributedRecordings']).toBe('No recordings with this singer yet.');
    expect(texts['recording.attribution.success']).toBe('Singer saved.');
    expect(texts['recording.attribution.removeSuccess']).toBe('Singer removed.');
    expect(texts['recording.attribution.error']).toBe('Failed to save the singer.');
    expect(texts['recording.attribution.changedMeanwhile']).toContain('Open "Who is singing?" again');
  });
});

// The technical noun (or its verb) each language used before. Only the singer's own screens are checked:
// elsewhere "attribué" or "atribuída" can be a normal word, for example for assigning a role.
const OLD_WORDS = {
  nl: /vermelding|toegeschreven/i,
  es: /atribu/i,
  it: /attribu/i,
  fr: /attribu/i,
  pt: /atribu/i,
  ru: /указани/i,
  // "riqsichiy" alone also means "publish" in this dictionary, so match the old singer phrase.
  qu: /takiqta riqsichi/i,
} as const;

describe('singer wording (other languages)', () => {
  it.each(Object.entries(OLD_WORDS))('%s says it in plain words', (locale, word) => {
    const dictionary = DICTIONARIES[locale as keyof typeof OLD_WORDS] as Record<string, string>;
    const left = Object.entries(dictionary).filter(
      ([key, text]) => (key.startsWith('recording.') || key.startsWith('user.profile.')) && word.test(text),
    );
    expect(left).toEqual([]);
  });
});
