/* ha-lockclock-card – erzeugt aus src/, nicht von Hand ändern */
(() => {
// Raster, Uhrzeit in Worten, Glückwünsche und Einstellungen. Ohne Browser prüfbar.

const COLS = 13;
const ROWS = [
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
function timeWords(date) {
  const h = date.getHours();
  const m = date.getMinutes();
  const step = Math.floor(m / 5);
  const hour = (h + (step >= 5 ? 1 : 0)) % 12;
  const words = [[0, 0, 2], [0, 3, 3], ...STEPS[step], step === 0 && hour === 1 ? [3, 9, 3] : HOURS[hour], ...(step === 0 ? [[7, 9, 3]] : []), PART[partOf(h)]];
  return { words, dots: m % 5, text: words.map(([r, c, n]) => ROWS[r].slice(c, c + n).toLowerCase()).join(' ') };
}

/** Glückwunsch des Tages oder null. Ein Geburtstag geht vor; bei mehreren wechselt der Name jede Minute. */
function greeting(date, birthdays = []) {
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
function numberCells(n) {
  const text = String(n);
  const left = Math.floor((COLS - (text.length * 7 - 1)) / 2);
  const out = [];
  [...text].forEach((d, k) => [...DIGITS[d]].forEach((row, y) => {
    for (let x = 0; x < 3; x++) if (Number(row) & (4 >> x)) for (const dy of [0, 1]) for (const dx of [0, 1]) out.push((2 + y * 2 + dy) * COLS + left + k * 7 + x * 2 + dx);
  }));
  return out;
}

/** Vorstellung um Mitternacht: soon (kurz davor), count (10 bis 1), wild (10 Sekunden), party (bis 0:01 Uhr mit Glückwunsch) oder null. */
function newYearShow(date) {
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  const [h, m, s] = [date.getHours(), date.getMinutes(), date.getSeconds()];
  if (day === 1231 && h === 23 && m === 59 && s >= 40) return s < 50 ? { type: 'soon' } : { type: 'count', n: 60 - s };
  if (day === 101 && h === 0 && m === 0) return { type: s < 10 ? 'wild' : 'party' };
  return null;
}

/** Alles, was gerade zu sehen ist: Buchstaben, leuchtende Felder, Punkte und Glückwunsch. */
function face(date, birthdays) {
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
const upper = (s) => String(s ?? '').trim().toLocaleUpperCase('de-DE');

/** „12.4.“, „12.04.1990“ oder „1990-04-12“ → 412 */
function dayNumber(text) {
  const s = String(text ?? '').trim();
  const de = /^(\d{1,2})\.(\d{1,2})\.?(\d{4})?$/.exec(s);
  const iso = /^(?:\d{4}-)?(\d{1,2})-(\d{1,2})$/.exec(s);
  const [d, m] = de ? [Number(de[1]), Number(de[2])] : iso ? [Number(iso[2]), Number(iso[1])] : [0, 0];
  return m >= 1 && m <= 12 && d >= 1 && d <= 31 ? m * 100 + d : null;
}

function normalize(raw) {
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
const canLock = (cfg) => Boolean(cfg && cfg.word && cfg.lock !== 'never');

/** Von selbst und aus der Ferne sperrt sich nur das Panel: ein Linux-Rechner wie der Raspberry Pi, kein Handy und kein Laptop. */
function isPanel(cfg, nav) {
  if (!canLock(cfg)) return false;
  return cfg.lock === 'always' || (/linux/i.test((nav && nav.platform) || '') && !/android/i.test((nav && nav.userAgent) || ''));
}


// ---------- Zifferblatt ----------

const HOT = 700; // so lange bleibt ein getippter Buchstabe gelb
const FORGET = 5000; // danach beginnt die Eingabe von vorn
const OPEN = 1000; // so lange leuchtet das richtige Wort grün

const FACE_STYLE = `
:host{display:block;cursor:default;position:relative;container-type:size;overflow:hidden;font-family:Inter,Roboto,system-ui,sans-serif;
  --bg:#F2F4F6;--card:#FFF;--text:#16202A;--off:#CBD3DA;--inner:#EEF1F4;--wish:#8A5A00;--wish-bg:#FCF0DA;--good:#1E9E7A;--on-good:#FFF;background:var(--bg)}
:host([data-theme="dark"]){--bg:#0F1418;--card:#182028;--text:#E8EEF2;--off:#3A4854;--inner:#1F2933;--wish:#F2B544;--wish-bg:#443C2A;--good:#5FD4B1;--on-good:#0F1418}
.f{--u:min(calc(100cqw / 1280),calc(100cqh / 1024));position:absolute;inset:calc(var(--u)*16);background:var(--card);border-radius:calc(var(--u)*12);display:grid;place-items:center;user-select:none;-webkit-user-select:none}
.g{display:grid;grid-template-columns:repeat(13,calc(var(--u)*88));grid-auto-rows:calc(var(--u)*64)}
button{border:0;margin:0;padding:0;background:none;display:grid;place-items:center;font:inherit;cursor:inherit;touch-action:manipulation;outline:0;-webkit-tap-highlight-color:transparent}
span{width:calc(var(--u)*56);height:calc(var(--u)*54);border-radius:calc(var(--u)*10);display:grid;place-items:center;font-size:calc(var(--u)*38);line-height:1;font-weight:500;color:var(--off);transition:color .4s,background .4s}
.on span{color:var(--text);font-weight:700}
.w span{width:100%;color:var(--wish);background:var(--wish-bg);font-weight:700;border-radius:0}
.w.l span{border-radius:calc(var(--u)*10) 0 0 calc(var(--u)*10)}.w.r span{border-radius:0 calc(var(--u)*10) calc(var(--u)*10) 0}.w.o span{border-radius:calc(var(--u)*10)}
.hot span{color:#16202A;background:#F2B544;font-weight:700;transition:none}
.s span{color:#16202A;background:var(--c);font-weight:700;border-radius:calc(var(--u)*10)}.show span{transition:color .25s,background .25s}.show i{background:var(--c)}
.done button span{color:var(--off);background:none;font-weight:500}.done button.ok span{color:var(--on-good);background:var(--good);font-weight:700}
i{position:absolute;width:calc(var(--u)*12);height:calc(var(--u)*12);border-radius:50%;background:var(--inner);transition:background .5s}i.on{background:var(--text)}
i:nth-of-type(1){left:calc(var(--u)*22);top:calc(var(--u)*22)}i:nth-of-type(2){right:calc(var(--u)*22);top:calc(var(--u)*22)}i:nth-of-type(3){right:calc(var(--u)*22);bottom:calc(var(--u)*22)}i:nth-of-type(4){left:calc(var(--u)*22);bottom:calc(var(--u)*22)}
@media (prefers-reduced-motion:reduce){span,i{transition:none}}`;

const COLORS = ['#F2B544', '#5FD4B1', '#FF8A8A', '#7FB8F0', '#C3A2F7'];
const any = (list) => list[Math.floor(Math.random() * list.length)];
const TEST = 'silvester-test'; // ?silvester-test an der Adresse spielt Mitternacht sofort vor, immer wieder
let testFrom = 0;

function clockNow(win) {
  if (!win.location.search.includes(TEST)) { testFrom = 0; return new Date(); }
  testFrom = testFrom || Date.now();
  return new Date(new Date(2026, 11, 31, 23, 59, 45).getTime() + ((Date.now() - testFrom) % 80000));
}

/** Wortuhr in einem Schattenbaum. onWord wird gerufen, wenn das Wort stimmt; ohne onWord ist sie nur eine Uhr. */
class Face {
  constructor(host, onWord) {
    const doc = host.ownerDocument;
    this.root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    this.host = host;
    this.onWord = onWord;
    this.typed = [];
    this.root.innerHTML = `<style>${FACE_STYLE}</style><div class="f" role="img"><i></i><i></i><i></i><i></i><div class="g"></div></div>`;
    this.f = this.root.querySelector('.f');
    this.keys = Array.from({ length: 182 }, (_, i) => {
      const b = doc.createElement('button');
      b.type = 'button';
      b.tabIndex = -1;
      b.append(doc.createElement('span'));
      if (onWord) b.addEventListener('click', () => this.tap(i));
      return b;
    });
    this.root.querySelector('.g').append(...this.keys);
  }

  update(cfg, dark, now = clockNow(this.host.ownerDocument.defaultView)) {
    this.cfg = cfg;
    this.dark = dark;
    const type = (newYearShow(now) || {}).type;
    this.host.setAttribute('data-theme', dark ? 'dark' : 'light');
    const v = face(now, cfg.birthdays);
    this.letters = v.letters;
    if (this.f.getAttribute('aria-label') !== v.text) this.f.setAttribute('aria-label', v.text);
    this.keys.forEach((b, i) => {
      const s = b.firstChild;
      if (s.textContent !== v.letters[i]) s.textContent = v.letters[i];
      b.classList.toggle('on', v.on.has(i) && type !== 'count'); // beim Countdown leuchtet nur die Zahl
      for (const c of ['l', 'm', 'r', 'o']) b.classList.toggle(c, v.wish[i] === c);
      b.classList.toggle('w', Boolean(v.wish[i]) && type !== 'wild'); // der Glückwunsch kommt erst nach dem Feuerwerk
    });
    this.root.querySelectorAll('i').forEach((d, i) => d.classList.toggle('on', i < v.dots));
    this.v = v;
    if (type && !this.stage) {
      this.stage = setInterval(() => this.play(), 100);
      this.play();
    }
  }

  /** Silvester: Sekunden genau herunterzählen, dann leuchten die Buchstaben zufällig bunt. */
  play() {
    const win = this.host.ownerDocument.defaultView;
    const now = clockNow(win);
    const show = this.host.isConnected ? newYearShow(now) : null;
    const step = show && `${show.type}${show.n || ''}`;
    if (!show) {
      clearInterval(this.stage);
      this.stage = null;
    } else if (!(this.lit > Date.now() - 20000)) {
      this.lit = Date.now();
      win.dispatchEvent(new win.Event('pointerdown')); // weckt die Nacht-Stufe von ha-sysinfo-card, damit es hell ist
    }
    if (step !== this.step) {
      this.step = step;
      this.update(this.cfg, this.dark, now); // Uhrzeit und Glückwunsch springen genau um Mitternacht um
      this.colors = {};
      if (show && show.type === 'count') numberCells(show.n).forEach((i) => { this.colors[i] = COLORS[0]; });
    }
    const busy = show && (show.type === 'wild' || show.type === 'party');
    // Jeder Buchstabe wechselt für sich und höchstens etwa zweimal je Sekunde, nie blitzt das ganze Feld
    if (busy) this.keys.forEach((b, i) => { if (Math.random() < 0.15) this.colors[i] = Math.random() < (show.type === 'wild' ? 0.5 : 0.25) ? any(COLORS) : ''; });
    this.f.classList.toggle('show', Boolean(busy));
    if (busy) this.f.style.setProperty('--c', COLORS[now.getSeconds() % COLORS.length]);
    this.keys.forEach((b, i) => {
      const c = show && !(this.v.wish[i] && show.type === 'party') && this.colors[i];
      b.classList.toggle('s', Boolean(c));
      if (c) b.style.setProperty('--c', c);
    });
  }

  tap(i) {
    if (this.done) return;
    const { word } = this.cfg;
    // Es zählt das Ende der Eingabe: vertippt heißt einfach neu anfangen. Der Buchstabe wird beim Tippen
    // festgehalten, weil die letzte Reihe an Geburtstagen wechseln kann.
    this.typed = [...this.typed, { i, letter: this.letters[i] }].slice(-word.length);
    clearTimeout(this.cool);
    clearTimeout(this.forget);
    this.keys.forEach((b, k) => b.classList.toggle('hot', k === i));
    if (this.typed.map((t) => t.letter).join('') === word) {
      this.done = true;
      this.f.classList.add('done');
      this.typed.forEach((t) => this.keys[t.i].classList.add('ok'));
      this.keys[i].classList.remove('hot');
      setTimeout(() => this.onWord(), OPEN);
      return;
    }
    this.cool = setTimeout(() => this.keys[i].classList.remove('hot'), HOT);
    this.forget = setTimeout(() => { this.typed = []; }, FORGET);
  }
}

// ---------- Sperre über allen Ansichten ----------
// Läuft, sobald die Karte geladen ist, also auf jeder Ansicht und auch nach dem Neuladen.

const CFG = 'ha-lockclock-card.config'; // Einstellungen und Pfad der Uhr-Ansicht, von der Karte hinterlegt
const STATE = 'ha-lockclock-card.state'; // vorhanden = gesperrt
const RING_NAV = 'ha-cam-card.ringnav'; // ha-cam-card merkt sich hier Klingel und Kamera-Ansicht
const RING_FOR = 120000;
const LAYER = 2147482000; // unter dem Eilband von ha-news-card (…3000) und der Nacht-Ebene von ha-sysinfo-card (…3647)
const BAD = ['unavailable', 'unknown', '', undefined, null];

function startLock(win) {
  if (win.__haLockclock) return win.__haLockclock;
  const doc = win.document;
  const load = (key) => { try { return JSON.parse(win.localStorage.getItem(key) || win.sessionStorage.getItem(key)); } catch (e) { return null; } };
  const store = (key, v) => { try { win.localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* gilt dann bis zum Neuladen */ } };
  const keep = () => {
    const place = panel() ? 'localStorage' : 'sessionStorage';
    try { if (state) win[place].setItem(STATE, JSON.stringify(state)); else { win.localStorage.removeItem(STATE); win.sessionStorage.removeItem(STATE); } } catch (e) { /* gilt dann bis zum Neuladen */ }
  };
  const root = () => doc.querySelector('home-assistant');

  let saved = load(CFG); // { cfg, path }
  let state = load(STATE); // { dark }, am Panel dauerhaft, sonst nur bis der Browser geschlossen wird
  let host = null;
  let clock = null;
  let hidden = []; // [Element, display] der verdeckten Dialoge
  let back = ''; // Ansicht, in die es nach dem Entsperren geht
  let touched = Date.now();
  let ring = null; // { path, until, seen }
  let bell; // letzter Zustand der Klingel
  let helper; // letzter Zustand des Helfers

  const panel = () => Boolean(saved) && isPanel(saved.cfg, win.navigator);

  /** Dialoge liegen im Browser über allem, auch über der Sperre. Darum werden sie so lange ausgeblendet. */
  const cover = (on) => {
    const ha = root();
    const kids = ha && ha.shadowRoot ? [...ha.shadowRoot.children] : [];
    for (const el of kids) {
      if (el.localName === 'home-assistant-main') el.toggleAttribute('inert', on);
      else if (on && el.localName !== 'style' && el.style && !hidden.some(([h]) => h === el)) {
        hidden.push([el, el.style.display]);
        el.style.display = 'none';
      }
    }
    if (!on) { hidden.forEach(([el, d]) => { el.style.display = d; }); hidden = []; }
  };

  const paint = (hass) => {
    const now = Date.now();
    const show = Boolean(state) && Boolean(saved) && canLock(saved.cfg) && !(ring && ring.seen && now < ring.until);
    if (!show) {
      if (host) { host.remove(); host = null; clock = null; cover(false); }
      return;
    }
    if (!host) {
      host = doc.createElement('div');
      host.id = 'ha-lockclock';
      // Am Panel wird getippt, ein Mauszeiger stört dort nur
      const pointer = isPanel({ ...saved.cfg, lock: 'panel' }, win.navigator) ? 'none' : 'default';
      host.style.cssText = `position:fixed;inset:0;box-sizing:border-box;border:0 solid var(--bg);cursor:${pointer};z-index:${LAYER}`;
      for (const type of ['pointerdown', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'click', 'contextmenu']) host.addEventListener(type, (e) => e.stopPropagation(), { passive: true });
      clock = new Face(host, () => api.unlock());
      doc.body.appendChild(host);
    }
    if (hass) {
      const dark = saved.cfg.theme === 'dark' || (saved.cfg.theme === 'auto' && Boolean(hass.themes && hass.themes.darkMode));
      if (dark !== state.dark) { state.dark = dark; keep(); }
    }
    // Ein Eilband bleibt lesbar, die Uhr rückt darunter
    const news = doc.getElementById('ha-news-eilband');
    const band = news && news.shadowRoot && news.shadowRoot.querySelector('.band');
    host.style.borderTopWidth = band ? `${Math.round(band.getBoundingClientRect().bottom)}px` : '0';
    clock.update(saved.cfg, state.dark);
    cover(true);
  };

  /** Klingelt es, springt ha-cam-card zur Kamera. Nur diese Ansicht ist dann frei, beim Verlassen ist wieder gesperrt. */
  const watchBell = (hass) => {
    const nav = load(RING_NAV);
    const s = nav && nav.entity && hass.states[nav.entity];
    const next = s ? s.state : undefined;
    if (!BAD.includes(bell) && !BAD.includes(next) && bell !== next) ring = { path: nav.path, until: Date.now() + RING_FOR, seen: false };
    bell = next;
  };
  const followRing = () => {
    if (!ring) return;
    if (win.location.pathname === ring.path) ring.seen = true;
    else if (ring.seen) ring = null;
    if (ring && Date.now() >= ring.until) ring = null;
  };

  const tell = (on) => {
    const ha = root();
    const hass = ha && ha.hass;
    const id = saved && saved.cfg.entity;
    if (!id || !panel() || !hass || !hass.states[id] || hass.states[id].state === (on ? 'on' : 'off')) return;
    Promise.resolve(hass.callService('input_boolean', on ? 'turn_on' : 'turn_off', { entity_id: id })).catch(() => {});
  };

  /** Der Helfer sperrt und entsperrt aus der Ferne, zum Beispiel vom Handy. Es zählt nur der Wechsel. */
  const watchHelper = (hass) => {
    const id = saved && saved.cfg.entity;
    const s = id && hass.states[id];
    const next = s ? s.state : undefined;
    if (next !== 'on' && next !== 'off') return;
    // Beim Start gilt der Helfer, außer er hat von der Sperre noch gar nichts erfahren
    if (helper === undefined ? next === 'on' || (state && state.told) : helper !== next) {
      if (next === 'on') api.lock(false);
      else if (state) api.unlock(false);
    }
    helper = next;
    if (state && next === 'on' && !state.told) { state.told = true; keep(); }
  };

  const tick = () => {
    const ha = root();
    const hass = ha && ha.hass;
    const here = win.location.pathname;
    if (!(saved && here === saved.path) && !(ring && ring.path === here)) back = here;
    if (hass && hass.states && panel()) {
      watchHelper(hass);
      watchBell(hass);
      const { after } = saved.cfg;
      if (!state && after && Date.now() - touched >= after * 60000) api.lock();
    }
    followRing();
    paint(hass);
  };

  const api = {
    /** Von der Karte: Einstellungen dieses Geräts merken. */
    remember(cfg, path) { saved = { cfg, path }; store(CFG, saved); },
    lock(report = true) {
      if (state || !saved || !canLock(saved.cfg)) return;
      state = { dark: false };
      keep();
      ring = null;
      if (report) tell(true);
      const ha = root();
      paint(ha && ha.hass);
    },
    unlock(report = true) {
      state = null;
      keep();
      touched = Date.now();
      if (report) tell(false);
      const here = win.location.pathname;
      if (saved && here === saved.path) {
        const to = saved.cfg.home || (back !== here && back) || here.split('/').slice(0, 2).join('/');
        win.history.pushState(null, '', to);
        win.dispatchEvent(new win.CustomEvent('location-changed', { detail: { replace: false } }));
      }
      paint(null);
    },
    get locked() { return Boolean(state); },
    tick,
  };
  win.__haLockclock = api;

  const touch = () => {
    touched = Date.now();
    if (ring && ring.seen) ring.until = touched + RING_FOR; // wer an der Tür spricht, wird nicht unterbrochen
  };
  for (const type of ['pointerdown', 'keydown', 'wheel']) win.addEventListener(type, touch, { capture: true, passive: true });
  for (const type of ['location-changed', 'popstate']) win.addEventListener(type, () => win.setTimeout(tick, 0));
  win.setInterval(tick, 1000);
  tick();
  return api;
}


const VERSION = '0.2.0';

class HaLockclockCard extends HTMLElement {
  setConfig(raw) {
    this._config = normalize(raw);
    this.style.display = 'block';
    this.style.height = this._config.height;
    if (this.isConnected) this._remember();
    this._paint();
  }

  set hass(hass) { this._hass = hass; this._paint(); }

  connectedCallback() {
    this._timer = setInterval(() => { this._paint(); this._arm(); }, 1000);
    this._paint();
    if (!this._config) return;
    this._armed = false;
    this._arm();
  }

  /** Wer die Ansicht mit der Uhr öffnet oder das Bearbeiten beendet, sperrt damit im Vollbild. */
  _arm() {
    if (!this._config || this._editing()) { this._armed = false; return; }
    if (this._armed) return;
    this._armed = true;
    this._remember();
    if (canLock(this._config)) startLock(window).lock();
  }

  disconnectedCallback() { clearInterval(this._timer); }

  _editing() { return /[?&]edit=1/.test(location.search) || this.preview || this.editMode; }

  _remember() { if (!this._editing()) startLock(window).remember(this._config, location.pathname); }

  _paint() {
    if (!this._config) return;
    const c = this._config;
    const dark = c.theme === 'dark' || (c.theme === 'auto' && Boolean(this._hass && this._hass.themes && this._hass.themes.darkMode));
    if (!this._face) this._face = new Face(this);
    this._face.update(c, dark);
  }

  getCardSize() { return 16; }

  static getStubConfig() { return { word: '' }; }
}

startLock(window);
if (!customElements.get('ha-lockclock-card')) customElements.define('ha-lockclock-card', HaLockclockCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'ha-lockclock-card')) window.customCards.push({ type: 'ha-lockclock-card', name: 'ha-lockclock-card', description: 'Wortuhr fürs Wandpanel: zeigt die Uhrzeit in Worten und sperrt den Bildschirm.' });
console.info(`%c ha-lockclock-card %c ${VERSION} `, 'background:#F2B544;color:#0F1418;font-weight:700', 'background:#16202A;color:#fff');

})();
