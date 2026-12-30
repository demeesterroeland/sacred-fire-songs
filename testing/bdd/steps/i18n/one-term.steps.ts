// testing/bdd/features/i18n/one-term.feature (@unit scenarios)
import { Given, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { DICTIONARIES, SUPPORTED_LOCALES } from '../../../../lib/i18n';

const dict = (l: string) => DICTIONARIES[l as keyof typeof DICTIONARIES] as Record<string, string>;

Then('in every language but Runasimi the favourite toasts name the favourites like the user menu does', function () {
  const stem: Record<string, string> = { en: 'favorites', nl: 'favorieten', es: 'favoritas', it: 'preferiti', ru: 'избран', fr: 'favoris', pt: 'favoritas' };
  for (const [locale, word] of Object.entries(stem)) {
    const dict = DICTIONARIES[locale as keyof typeof DICTIONARIES] as Record<string, string>;
    for (const k of ['userMenu.favorites', 'favorites.toast.added', 'favorites.toast.removed', 'favorites.toast.view']) {
      assert.ok(dict[k].toLowerCase().includes(word), `${locale}: ${k}`);
    }
  }
});

Given('every interface language', function () {
  assert.equal(SUPPORTED_LOCALES.length, 8);
});

Then('no string says {string} or the old word for it', function (word: string) {
  assert.ok(word); // the quoted word is the English one; every language's own old word is listed below
  const old: Record<string, RegExp> = {
    en: /\btakes?\b/i, nl: /\b(takes?|oefentakes?)\b/i, es: /\btomas?\b/i, it: /\btakes?\b/i,
    ru: /дубл(ь|я|ю|ем|е|и|ей|ям|ями|ях)\b/i, qu: /\btoma(kuna|ykikuna|ta|pa|qa|ykita)?\b/i, fr: /\bprises?\b(?! en charge)/i, pt: /\btakes?\b/i,
  };
  for (const l of SUPPORTED_LOCALES) {
    const bad = Object.entries(dict(l)).filter(([k, v]) => k !== 'settings.privacy.dataExport' && old[l].test(v));
    assert.deepEqual(bad, [], l);
  }
});

Then('the recorder toggle has the same label as the Practice tab', function () {
  assert.equal(dict('en')['recorder.tab.record'], dict('en')['practice.tab.record']);
});

Then('the heart on the song page uses the word of the user menu\'s {string}', function (menu: string) {
  assert.ok(menu);
  const stem: Record<string, RegExp> = { en: /favou?rite/i, nl: /favoriet/i, es: /favorit/i, it: /preferit/i, ru: /избранн/i, qu: /munasqa/i, fr: /favori/i, pt: /favorit/i };
  for (const l of SUPPORTED_LOCALES) {
    assert.match(dict(l)['song.addToFavorites'], stem[l], l);
    assert.match(dict(l)['userMenu.favorites'], stem[l], l);
  }
});
