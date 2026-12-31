import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROWS, COLS, timeWords, greeting, face, normalize, dayNumber, canLock, isPanel, newYearShow, numberCells } from '../src/logic.js';

const at = (h, m, mo = 5, d = 10) => new Date(2027, mo - 1, d, h, m);
const HOUR = ['zwölf', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf'];
const STEP = ['', 'fünf nach', 'zehn nach', 'viertel nach', 'zwanzig nach', 'fünf vor halb', 'halb', 'fünf nach halb', 'zwanzig vor', 'viertel vor', 'zehn vor', 'fünf vor'];

test('Raster: 14 Reihen zu 13 Buchstaben', () => {
  assert.equal(ROWS.length, 14);
  assert.ok(ROWS.every((r) => r.length === COLS));
});

test('Jede Minute des Tages ergibt den richtigen Satz, in Leserichtung und mit Abstand zwischen den Wörtern', () => {
  for (let t = 0; t < 1440; t++) {
    const h = Math.floor(t / 60); const m = t % 60; const s = Math.floor(m / 5);
    const { words, dots, text } = timeWords(at(h, m));
    const part = h < 5 || h >= 22 ? 'nachts' : h < 11 ? 'morgens' : h < 14 ? 'mittags' : h < 18 ? 'nachmittags' : 'abends';
    const n = (h + (s >= 5 ? 1 : 0)) % 12;
    const hour = s === 0 && n === 1 ? 'ein' : HOUR[n];
    assert.equal(text, ['es ist', STEP[s], hour, s ? '' : 'uhr', part].filter(Boolean).join(' '), `${h}:${m}`);
    assert.equal(dots, m % 5);
    words.slice(1).forEach(([r, c], i) => { const [pr, pc, pn] = words[i]; assert.ok(r > pr || (r === pr && c > pc + pn), `${h}:${m}`); });
  }
});

test('Glückwünsche stehen lesbar im Raster und verdecken nie die Uhrzeit', () => {
  const b = [{ name: 'MIA', day: 510 }];
  const read = (d) => { const v = face(d, b); return Object.keys(v.wish).map((i) => v.letters[i]).join(''); };
  assert.equal(read(at(23, 59, 12, 31)), ''); assert.equal(read(at(0, 0, 1, 1)), 'HAPPYNEWYEAR'); assert.equal(read(at(23, 59, 1, 1)), 'HAPPYNEWYEAR');
  assert.equal(read(at(9, 0, 12, 24)), 'FROHEWEIHNACHTEN'); assert.equal(read(at(9, 0, 12, 26)), 'FROHEWEIHNACHTEN');
  assert.equal(read(at(9, 0)), 'HAPPYBIRTHDAYMIA');
  assert.equal(read(at(9, 0, 1, 2)), '');
  for (const [mo, d] of [[5, 10], [1, 1], [12, 24]]) for (let t = 0; t < 1440; t += 5) {
    const v = face(at(Math.floor(t / 60), t % 60, mo, d), b);
    assert.ok([...v.on].every((i) => !v.wish[i]));
  }
});

test('Mehrere Geburtstage wechseln sich ab, ein Geburtstag geht vor Neujahr', () => {
  const b = [{ name: 'MIA', day: 101 }, { name: 'BEN', day: 101 }];
  assert.equal(greeting(at(9, 0, 1, 1), b).name, 'MIA'); assert.equal(greeting(at(9, 1, 1, 1), b).name, 'BEN');
});

test('Jedes Wort lässt sich an jedem Tag tippen', () => {
  for (const [mo, d] of [[5, 10], [1, 1], [12, 24], [3, 3]]) {
    const v = face(at(9, 0, mo, d), [{ name: 'MAXIMILIANEOO', day: 510 }]);
    for (const l of 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ') assert.ok(v.letters.includes(l), `${l} am ${d}.${mo}.`);
  }
});

test('Einstellungen', () => {
  const c = normalize({ word: ' möwe ', birthdays: [{ name: 'Mia', date: '12.4.' }] });
  assert.equal(c.word, 'MÖWE'); assert.deepEqual(c.birthdays, [{ name: 'MIA', day: 412 }]); assert.equal(c.after, 0);
  assert.equal(normalize({ word: 'Fuß' }).word, 'FUSS');
  for (const [s, n] of [['12.04.1990', 412], ['1990-04-12', 412], ['04-12', 412], ['31.13.', null], ['', null]]) assert.equal(dayNumber(s), n);
  for (const bad of [{ word: 'ab' }, { word: 'abc1' }, { word: 'zwei wörter' }, { lock: 'ja' }, { after: 'x' }, { entity: 'light.x' }, { birthdays: [{ name: 'Mia', date: 'morgen' }] }]) assert.throws(() => normalize(bad));
});

test('Öffnen sperrt überall, von selbst und aus der Ferne nur das Panel', () => {
  const c = normalize({ word: 'MÖWE' }); const pi = { platform: 'Linux aarch64', userAgent: '' };
  assert.ok(canLock(c)); assert.ok(!canLock(normalize({}))); assert.ok(!canLock(normalize({ word: 'MÖWE', lock: 'never' })));
  assert.ok(isPanel(c, pi)); assert.ok(!isPanel(c, { platform: 'MacIntel', userAgent: '' })); assert.ok(!isPanel(c, { platform: 'iPhone', userAgent: '' }));
  assert.ok(!isPanel(c, { platform: 'Linux armv8l', userAgent: 'Android' })); assert.ok(!isPanel(normalize({}), pi)); assert.ok(isPanel(normalize({ word: 'MÖWE', lock: 'always' }), {}));
});

test('Silvester: zählt von 10 bis 1 und feiert ab Mitternacht eine Minute lang', () => {
  const t = (mo, d, h, m, s) => { const x = newYearShow(new Date(2026 + (mo === 1), mo - 1, d, h, m, s)); return x && (x.n || x.type); };
  assert.deepEqual([50, 51, 58, 59].map((s) => t(12, 31, 23, 59, s)), [10, 9, 2, 1]);
  assert.equal(t(12, 31, 23, 59, 39), null); assert.equal(t(12, 31, 23, 59, 40), 'soon'); assert.equal(t(1, 1, 0, 0, 0), 'wild'); assert.equal(t(1, 1, 0, 0, 10), 'party');
  assert.equal(t(1, 1, 0, 1, 0), null); assert.equal(t(12, 30, 23, 59, 55), null); assert.equal(t(1, 2, 0, 0, 5), null);
  for (let n = 1; n <= 10; n++) { const c = numberCells(n); assert.equal(new Set(c).size, c.length); assert.ok(c.every((i) => i >= 0 && i < 182)); }
});
