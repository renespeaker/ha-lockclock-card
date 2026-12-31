import { test, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const CODE = readFileSync('dist/ha-lockclock-card.js', 'utf8');
const CONFIG = { word: 'MÖWE', lock: 'always', entity: 'input_boolean.sperre' };
const UHR = '/dashboard-test/uhr'; const WETTER = '/dashboard-test/wetter'; const KAMERA = '/dashboard-test/kameras';
afterEach(() => mock.timers.reset());

/** Kleine Nachbildung von Home Assistant: Ansichten wechseln über location-changed. */
function start({ path = WETTER, config = CONFIG, storage = {}, helper = 'off', platform = '', now = new Date(2027, 4, 10, 9, 0) } = {}) {
  mock.timers.enable({ apis: ['Date', 'setTimeout', 'setInterval'], now });
  const { window } = new JSDOM('<!doctype html><body><home-assistant></home-assistant></body>', { url: `http://ha.local${path}`, runScripts: 'outside-only' });
  for (const k of ['setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'Date']) window[k] = globalThis[k];
  for (const [k, v] of Object.entries(storage)) window.localStorage.setItem(k, v);
  window.console.info = () => {};
  Object.defineProperty(window.navigator, 'platform', { value: platform });
  const ha = window.document.querySelector('home-assistant');
  ha.attachShadow({ mode: 'open' }).innerHTML = '<home-assistant-main></home-assistant-main><ha-more-info-dialog></ha-more-info-dialog>';
  const main = ha.shadowRoot.querySelector('home-assistant-main'); const calls = [];
  ha.hass = {
    themes: { darkMode: false }, states: { 'input_boolean.sperre': { state: helper }, 'image.klingel': { state: '2027-05-10T06:00:00+00:00' } },
    callService: async (d, s, data) => { calls.push(s); ha.hass.states[data.entity_id] = { state: s === 'turn_on' ? 'on' : 'off' }; },
  };
  const show = () => {
    main.replaceChildren();
    if (window.location.pathname !== UHR) return;
    const el = window.document.createElement('ha-lockclock-card'); el.setConfig(config); main.append(el); el.hass = ha.hass;
  };
  window.addEventListener('location-changed', show);
  window.eval(CODE); show();
  const layer = () => window.document.getElementById('ha-lockclock');
  return {
    window, ha, main, calls, layer, path: () => window.location.pathname,
    wait: async (ms) => { for (let t = 0; t < ms; t += 500) { mock.timers.tick(500); await Promise.resolve(); } },
    go: (p) => { window.history.pushState(null, '', p); window.dispatchEvent(new window.CustomEvent('location-changed')); mock.timers.tick(1); },
    type: (word) => { for (const l of word) [...layer().shadowRoot.querySelectorAll('button')].find((b) => b.textContent === l).click(); },
    dialog: ha.shadowRoot.querySelector('ha-more-info-dialog'),
    storage: () => Object.fromEntries(Object.keys(window.localStorage).map((k) => [k, window.localStorage.getItem(k)])),
  };
}

test('Uhr-Ansicht öffnen sperrt, das Wort öffnet und führt zur letzten Ansicht zurück', async () => {
  const p = start(); assert.equal(p.layer(), null);
  p.go(UHR); assert.ok(p.layer()); assert.ok(p.main.hasAttribute('inert')); assert.equal(p.dialog.style.display, 'none');
  p.type('MÖWE'); await p.wait(1500);
  assert.equal(p.layer(), null); assert.equal(p.path(), WETTER); assert.ok(!p.main.hasAttribute('inert')); assert.equal(p.dialog.style.display, '');
  assert.deepEqual(p.calls, ['turn_on', 'turn_off']);
  p.go(UHR); assert.ok(p.layer(), 'sperrt beim nächsten Öffnen wieder');
});

test('Vertippt: nichts verrät etwas, das Ende der Eingabe zählt, nach fünf Sekunden beginnt sie neu', async () => {
  const p = start(); p.go(UHR); const text = () => p.layer().shadowRoot.querySelector('.f').textContent; const before = text();
  p.type('WEM'); await p.wait(1000); assert.ok(p.layer()); assert.equal(text(), before); assert.equal(p.layer().shadowRoot.querySelectorAll('.hot,.ok').length, 0);
  p.type('ÖW'); await p.wait(6000); p.type('E'); await p.wait(1500); assert.ok(p.layer(), 'nach der Pause vergessen');
  p.type('MMÖWE'); await p.wait(1500); assert.equal(p.layer(), null);
});

test('Kein Hinweis auf dem Bildschirm, dass gesperrt ist', () => {
  const p = start(); p.go(UHR); const html = p.layer().shadowRoot.querySelector('.f').outerHTML;
  assert.doesNotMatch(html, /sperr|lock|notfall|wort|MÖWE/i);
});

test('Neuladen und Ansichtswechsel heben die Sperre nicht auf', async () => {
  const a = start(); a.go(UHR); a.go(WETTER); await a.wait(2000); assert.ok(a.layer());
  const storage = a.storage(); mock.timers.reset();
  const b = start({ storage, helper: 'on' }); assert.ok(b.layer(), 'sofort da, ohne die Uhr-Ansicht'); b.type('MÖWE'); await b.wait(1500); assert.equal(b.layer(), null);
});

test('Von selbst sperren nach einer Zeit ohne Berührung', async () => {
  const p = start({ config: { ...CONFIG, after: 2 } }); p.go(UHR); p.type('MÖWE'); await p.wait(1500);
  await p.wait(100000); p.window.dispatchEvent(new p.window.Event('pointerdown')); await p.wait(100000); assert.equal(p.layer(), null);
  await p.wait(21000); assert.ok(p.layer()); assert.equal(p.path(), WETTER);
  p.type('MÖWE'); await p.wait(1500); assert.equal(p.path(), WETTER, 'bleibt in der Ansicht');
});

test('Der Helfer sperrt und entsperrt aus der Ferne', async () => {
  const p = start(); p.go(UHR); await p.wait(1000);
  p.ha.hass.states['input_boolean.sperre'] = { state: 'off' }; await p.wait(1000); assert.equal(p.layer(), null); assert.equal(p.path(), WETTER);
  p.ha.hass.states['input_boolean.sperre'] = { state: 'unavailable' }; await p.wait(1000); assert.equal(p.layer(), null);
  p.ha.hass.states['input_boolean.sperre'] = { state: 'on' }; await p.wait(1000); assert.ok(p.layer());
});

test('Klingel: nur die Kamera-Ansicht ist frei, danach ist wieder gesperrt', async () => {
  const p = start({ storage: { 'ha-cam-card.ringnav': JSON.stringify({ entity: 'image.klingel', path: KAMERA }) } });
  p.go(UHR); await p.wait(1000);
  const ring = (s) => { p.ha.hass.states['image.klingel'] = { state: s }; };
  ring('unavailable'); await p.wait(1000); ring('2027-05-10T06:00:00+00:00'); await p.wait(1000); p.go(KAMERA); await p.wait(1000); assert.ok(p.layer(), 'Neustart ist kein Klingeln');
  p.go(WETTER); ring('2027-05-10T07:01:00+00:00'); await p.wait(1000); assert.ok(p.layer(), 'andere Ansichten bleiben gesperrt');
  p.go(KAMERA); await p.wait(1000); assert.equal(p.layer(), null); assert.ok(!p.main.hasAttribute('inert'));
  p.go(WETTER); assert.ok(p.layer()); p.go(KAMERA); await p.wait(1000); assert.ok(p.layer(), 'nur einmal je Klingeln');
  ring('2027-05-10T07:05:00+00:00'); await p.wait(2000); assert.equal(p.layer(), null); await p.wait(121000); assert.ok(p.layer(), 'spätestens nach zwei Minuten');
});

test('Ohne Wort ist es nur eine Uhr, beim Bearbeiten wird nicht gesperrt, danach schon', async () => {
  for (const config of [{}, { word: 'MÖWE', lock: 'never' }]) { const p = start({ config }); p.go(UHR); assert.equal(p.layer(), null); assert.equal(p.main.firstChild.shadowRoot.querySelectorAll('button').length, 182); mock.timers.reset(); }
  const p = start(); p.go(`${UHR}?edit=1`); await p.wait(2000); assert.equal(p.layer(), null);
  p.window.history.replaceState(null, '', UHR); await p.wait(1000); assert.ok(p.layer());
});

test('Handy und Laptop: Vollbild beim Öffnen, aber nie von selbst und ohne Wirkung auf das Panel', async () => {
  const p = start({ config: { word: 'MÖWE', entity: 'input_boolean.sperre', after: 1 } }); // jsdom meldet kein Linux als platform
  p.go(UHR); assert.ok(p.layer()); assert.equal(p.window.localStorage.getItem('ha-lockclock-card.state'), null); assert.deepEqual(p.calls, []);
  p.type('MÖWE'); await p.wait(1500); assert.equal(p.layer(), null); await p.wait(120000); assert.equal(p.layer(), null);
  p.ha.hass.states['input_boolean.sperre'] = { state: 'on' }; await p.wait(2000); assert.equal(p.layer(), null);
});

test('Der Mauszeiger ist nur am Panel ausgeblendet', () => {
  for (const [platform, cursor] of [['Linux aarch64', 'none'], ['MacIntel', 'default']]) { const p = start({ platform }); p.go(UHR); assert.equal(p.layer().style.cursor, cursor); mock.timers.reset(); }
});

test('Mitternacht: Countdown, bunte Buchstaben, Glückwunsch; das Wort entsperrt auch dabei', async () => {
  const p = start({ now: new Date(2026, 11, 31, 23, 59, 30, 300) }); p.go(UHR); const q = (s) => p.layer().shadowRoot.querySelectorAll(s).length;
  await p.wait(18000); assert.equal(q('.s'), 0); await p.wait(2000); assert.ok(q('.s') > 60, '10'); assert.equal(q('button.on'), 0); await p.wait(9000); assert.equal(q('.s'), 24 + 8, '1');
  await p.wait(3000); assert.ok(q('.s') > 20); assert.equal(q('.w'), 0); await p.wait(10000); assert.equal(q('.w'), 12); assert.ok(q('.s') > 5);
  p.type('MÖWE'); await p.wait(1500); assert.equal(p.layer(), null); p.go(UHR); await p.wait(50000); assert.equal(q('.s'), 0); assert.equal(q('.w'), 12);
});
