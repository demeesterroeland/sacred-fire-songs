// testing/bdd/features/reader/auto-scroll-offer.feature (@unit scenarios)
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { endBelowFold } from '../../../../lib/reader/autoScroll';

interface State {
  viewport: number;
  endBottom: number;
  reserved: number;
}
const state = new WeakMap<object, State>();
const get = (w: object): State => {
  let s = state.get(w);
  if (!s) {
    s = { viewport: 800, endBottom: 0, reserved: 0 };
    state.set(w, s);
  }
  return s;
};

const offered = (w: object) => {
  const s = get(w);
  return endBelowFold({ endBottom: s.endBottom, viewportTop: 0, viewportHeight: s.viewport, scrollTop: 0, reservedBottom: s.reserved });
};

Given('a screen {int} px high', function (this: object, h: number) {
  get(this).viewport = h;
});

When('the end of the lyrics is {int} px from the top of the page', function (this: object, y: number) {
  get(this).endBottom = y;
});

Then('auto-scroll is not offered', function (this: object) {
  assert.equal(offered(this), false);
});

Then('auto-scroll is offered', function (this: object) {
  assert.equal(offered(this), true);
});

Given('a screen {int} px high with {int} px of fixed bars', function (this: object, h: number, bars: number) {
  get(this).viewport = h;
  get(this).reserved = bars;
});
