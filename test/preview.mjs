// Vorschaubilder mit ausgedachten Namen: npm run build && NODE_PATH=$(npm root -g) node test/preview.mjs [Zielordner]
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2] || 'docs';
const card = readFileSync('dist/ha-lockclock-card.js', 'utf8');
const browser = await chromium.launch();
for (const [file, time, dark, tap, wait] of [
  ['vorschau', '2027-05-10T10:23:00+02:00', false, '', 0],
  ['vorschau-abend', '2027-05-10T20:48:00+02:00', true, '', 0],
  ['vorschau-tippen', '2027-05-10T10:23:00+02:00', false, 'MÖW', 300],
  ['vorschau-silvester', '2026-12-31T22:37:00+01:00', true, '', 0],
  ['vorschau-geburtstag', '2027-04-12T07:15:00+02:00', false, '', 0],
  ['vorschau-weihnachten', '2026-12-24T17:30:00+01:00', true, '', 0],
]) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 1024 }, deviceScaleFactor: 2, timezoneId: 'Europe/Berlin', locale: 'de-DE' });
  page.on('pageerror', (e) => console.log('Seitenfehler:', e.message));
  await page.clock.setFixedTime(new Date(time));
  await page.route('**/*', (r) => (r.request().url() === 'http://preview.local/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: '<!doctype html><body style="margin:0"></body>' }) : r.abort()));
  await page.goto('http://preview.local/');
  await page.addScriptTag({ content: card });
  await page.evaluate((d) => { const el = document.createElement('ha-lockclock-card'); el.setConfig({ word: 'MÖWE', lock: 'always', height: '100vh', birthdays: [{ name: 'Mia', date: '12.4.' }] }); el.hass = { states: {}, themes: { darkMode: d } }; document.body.append(el); window.__haLockclock.tick(); }, dark);
  await page.evaluate((d) => document.getElementById('ha-lockclock').setAttribute('data-theme', d ? 'dark' : 'light'), dark);
  for (const l of tap) await page.locator('#ha-lockclock button').filter({ hasText: l }).first().click();
  await page.waitForTimeout(wait || 700);
  await page.screenshot({ path: `${out}/${file}.png` });
  await page.close();
}
await browser.close();
