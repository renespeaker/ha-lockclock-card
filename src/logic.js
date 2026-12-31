// Raster, Uhrzeit in Worten, Glückwünsche und Einstellungen. Ohne Browser prüfbar.

export const COLS = 13;
export const ROWS = [
  'ESKISTJZEHNBY',
  'ZWANZIGQFÜNFP',
  'VIERTELCNACHD',
  'VORXHALBMEINS',
  'ZWEIDREIUVIER',
  'ZWÖLFÜNFÄACHT',
  'SECHSIEBENELF',
  'NEUNZEHNKUHRÖ',
  'MORGENSABENDS',
  'NACHMITTAGSWL',
  'NACHTSKHAPPYÜ',
  'FROHENEWXYEAR',
  'KBIRTHDAYGÖMU',
  'JWEIHNACHTENQ',
];

// Jedes Wort: [Reihe, Spalte, Länge]
const FIVE = [1, 8, 4];
const TEN = [0, 7, 4];
const TWENTY = [1, 0, 7];
const QUARTER = [2, 0, 7];
const PAST = [2, 8, 4];
const TO = [3, 0, 3];
const HALF = [3, 4, 4];
const STEPS = [[], [FIVE, PAST], [TEN, PAST], [QUARTER, PAST], [TWENTY, PAST], [FIVE, TO, HALF], [HALF], [FIVE, PAST, HALF], [TWENTY, TO], [QUARTER, TO], [TEN, TO], [FIVE, TO]];
const HOURS = [[5, 0, 5], [3, 9, 4], [4, 0, 4], [4, 4, 4], [4, 9, 4], [5, 4, 4], [6, 0, 5], [6, 4, 6], [5, 9, 4], [7, 0, 4], [7, 4, 4], [6, 10, 3]]; // zwölf, eins … elf
const PART = { morgens: [8, 0, 7], mittags: [9, 4, 7], nachmittags: [9, 0, 11], abends: [8, 7, 6], nachts: [10, 0, 6] };
const partOf = (h) => (h >= 5 && h < 11 ? 'morgens' : h >= 11 && h < 14 ? 'mittags' : h >= 14 && h < 18 ? 'nachmittags' : h >= 18 && h < 22 ? 'abends' : 'nachts');

const NAME_ROW = 13;
const HAPPY = [10, 7, 5];
const GREETINGS = {
  newyear: [HAPPY, [11, 5, 3], [11, 9, 4]],
  birthday: [HAPPY, [12, 1, 8]],
  christmas: [[11, 0, 5], [13, 1, 11]],
};

const cells = ([r, c, n]) => Array.from({ length: n }, (_, i) => r * COLS + c + i);

/** Uhrzeit: leuchtende Wörter auf fünf Minuten genau, dazu 0 bis 4 Punkte für die Minuten dazwischen. */
export function timeWords(date) {
  const h = date.getHours();
  const m = date.getMinutes();
  const step = Math.floor(m / 5);
  const hour = (h + (step >= 5 ? 1 : 0)) % 12;
  const words = [[0, 0, 2], [0, 3, 3], ...STEPS[step], step === 0 && hour === 1 ? [3, 9, 3] : HOURS[hour], ...(step === 0 ? [[7, 9, 3]] : []), PART[partOf(h)]];
  return { words, dots: m % 5, text: words.map(([r, c, n]) => ROWS[r].slice(c, c + n).toLowerCase()).join(' ') };
}

/** Glückwunsch des Tages oder null. Ein Geburtstag geht vor; bei mehreren wechselt der Name jede Minute. */
export function greeting(date, birthdays = []) {
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  const names = birthdays.filter((b) => b.day === day).map((b) => b.name);
  if (names.length) return { type: 'birthday', name: names[date.getMinutes() % names.length] };
  if (day === 101) return { type: 'newyear' };
  if (day >= 1224 && day <= 1226) return { type: 'christmas' };
  return null;
}

// ---------- Silvester ----------

const DIGITS = ['75557', '26227', '71747', '71717', '55711', '74717', '74757', '71111', '75757', '75717']; // 3 × 5 Punkte, je Ziffer eine Zeile

/** Felder einer Zahl, je Bildpunkt 2 × 2 Buchstaben; die 10 füllt genau die Breite. */
export function numberCells(n) {
  const text = String(n);
  const left = Math.floor((COLS - (text.length * 7 - 1)) / 2);
  const out = [];
  [...text].forEach((d, k) => [...DIGITS[d]].forEach((row, y) => {
    for (let x = 0; x < 3; x++) if (Number(row) & (4 >> x)) for (const dy of [0, 1]) for (const dx of [0, 1]) out.push((2 + y * 2 + dy) * COLS + left + k * 7 + x * 2 + dx);
  }));
  return out;
}

/** Vorstellung um Mitternacht: soon (kurz davor), count (10 bis 1), wild (10 Sekunden), party (bis 0:01 Uhr mit Glückwunsch) oder null. */
export function newYearShow(date) {
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  const [h, m, s] = [date.getHours(), date.getMinutes(), date.getSeconds()];
  if (day === 1231 && h === 23 && m === 59 && s >= 40) return s < 50 ? { type: 'soon' } : { type: 'count', n: 60 - s };
  if (day === 101 && h === 0 && m === 0) return { type: s < 10 ? 'wild' : 'party' };
  return null;
}

/** Alles, was gerade zu sehen ist: Buchstaben, leuchtende Felder, Punkte und Glückwunsch. */
export function face(date, birthdays) {
  const t = timeWords(date);
  const g = greeting(date, birthdays);
  const rows = [...ROWS];
  const wish = {}; // Feld → l (Anfang), m, r (Ende), o (einzelner Buchstabe)
  if (g) {
    const parts = [...GREETINGS[g.type]];
    if (g.name) {
      const at = Math.min(4, COLS - g.name.length);
      rows[NAME_ROW] = rows[NAME_ROW].slice(0, at) + g.name + rows[NAME_ROW].slice(at + g.name.length);
      parts.push([NAME_ROW, at, g.name.length]);
    }
    for (const p of parts) cells(p).forEach((i, k, all) => { wish[i] = all.length === 1 ? 'o' : k === 0 ? 'l' : k === all.length - 1 ? 'r' : 'm'; });
  }
  return { letters: [...rows.join('')], on: new Set(t.words.flatMap(cells)), wish, dots: t.dots, text: t.text };
}

const LETTERS = /^[A-ZÄÖÜ]+$/;
export const upper = (s) => String(s ?? '').trim().toLocaleUpperCase('de-DE');

/** „12.4.“, „12.04.1990“ oder „1990-04-12“ → 412 */
export function dayNumber(text) {
  const s = String(text ?? '').trim();
  const de = /^(\d{1,2})\.(\d{1,2})\.?(\d{4})?$/.exec(s);
  const iso = /^(?:\d{4}-)?(\d{1,2})-(\d{1,2})$/.exec(s);
  const [d, m] = de ? [Number(de[1]), Number(de[2])] : iso ? [Number(iso[2]), Number(iso[1])] : [0, 0];
  return m >= 1 && m <= 12 && d >= 1 && d <= 31 ? m * 100 + d : null;
}

export function normalize(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('Einstellungen fehlen');
  const word = upper(raw.word);
  if (word && (!LETTERS.test(word) || word.length < 3 || word.length > 20)) throw new Error('word: 3 bis 20 Buchstaben (A bis Z, Ä, Ö, Ü), ohne Leerzeichen und Ziffern');
  const lock = raw.lock ?? 'panel';
  if (!['panel', 'always', 'never'].includes(lock)) throw new Error('lock: panel, always oder never');
  const after = Number(raw.after ?? 0);
  if (!(after >= 0)) throw new Error('after: Minuten als Zahl, 0 = nie');
  if (raw.entity && !/^input_boolean\./.test(raw.entity)) throw new Error('entity: ein Schalter-Helfer input_boolean.…');
  if (raw.birthdays && !Array.isArray(raw.birthdays)) throw new Error('birthdays: Liste mit name und date');
  const birthdays = (raw.birthdays || []).map((b) => {
    const name = upper(b && b.name);
    const day = dayNumber(b && b.date);
    if (!name || name.length > COLS) throw new Error(`birthdays: name fehlt oder ist länger als ${COLS} Zeichen`);
    if (!day) throw new Error(`birthdays: date bei ${b.name} bitte wie 12.4. schreiben`);
    return { name, day };
  });
  return { word, lock, after, entity: raw.entity || '', home: raw.home || '', birthdays, theme: ['light', 'dark'].includes(raw.theme) ? raw.theme : 'auto', height: raw.height || 'calc(100vh - var(--header-height, 56px))' };
}

/** Mit Wort sperrt das Öffnen der Ansicht auf jedem Gerät. */
export const canLock = (cfg) => Boolean(cfg && cfg.word && cfg.lock !== 'never');

/** Von selbst und aus der Ferne sperrt sich nur das Panel: ein Linux-Rechner wie der Raspberry Pi, kein Handy und kein Laptop. */
export function isPanel(cfg, nav) {
  if (!canLock(cfg)) return false;
  return cfg.lock === 'always' || (/linux/i.test((nav && nav.platform) || '') && !/android/i.test((nav && nav.userAgent) || ''));
}
