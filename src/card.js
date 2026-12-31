import { normalize, canLock } from './logic.js';
import { Face, startLock } from './lock.js';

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
