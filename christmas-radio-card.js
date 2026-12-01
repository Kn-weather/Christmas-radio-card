/**
 * Christmas Radio Card — custom Home Assistant card
 * A radio station player with:
 *   - Dynamic station image that updates when you select a station
 *   - Native HTML5 audio player with controls
 *   - Station buttons (click to load + play)
 *   - Visual editor to add/remove/edit stations
 *   - Auto-play toggle + auto-select first station option
 *   - HTTP to HTTPS upgrade for mixed-content streams
 *   - Stream error handling with user-friendly messages
 *
 * Install: save to /config/www/christmas-radio-card.js, add as resource:
 *   resources:
 *     - type: module
 *       url: /local/christmas-radio-card.js?v=1
 *
 * Usage (YAML):
 *   type: custom:christmas-radio-card
 *   title: Christmas Radio Stations
 *   subtitle: Select a station below to load or open
 *   default_image: https://example.com/default.jpg
 *   stations:
 *     - name: Christmas Movie Hits
 *       url: https://0nlineradio.radioho.st/0r-christmas-movie-hits/mp3-192?ref=radiobrowser
 *       image: https://example.com/movie-hits.jpg
 *     - name: Christmas FM Classics
 *       url: https://christmasfm.cdnstream1.com/2550_128.mp3
 *       image: https://example.com/fm-classics.jpg
 *
 * Or use the Visual Editor — add/remove stations from the config UI.
 */

// ===== Default configuration =====
function christmasRadioDefaultConfig() {
  return {
    title: 'Christmas Radio Stations',
    subtitle: 'Select a station below to load or open',
    default_image:
      'https://i.ibb.co/MyLrMRxP/CH-Movie.jpg',
    auto_play: true,
    auto_play_first: false,
    stations: [
      {
        name: 'Christmas Movie Hits',
        url: 'https://0nlineradio.radioho.st/0r-christmas-movie-hits/mp3-192?ref=radiobrowser',
        image: '',
      },
      {
        name: 'Christmas FM Classics',
        url: 'https://christmasfm.cdnstream1.com/2550_128.mp3',
        image: '',
      },
      {
        name: '181.FM Christmas Standards',
        url: 'http://listen.181fm.com/181-xstandards_128k.mp3',
        image: '',
      },
      {
        name: 'Christmas Vinyl HD',
        url: 'https://radio.dubbeh.net/stations/christmas-vinyl-hd-224',
        image: '',
      },
      {
        name: '181.FM Christmas R&B',
        url: 'https://radio.dubbeh.net/stations/181-fm-christmas-r-b-15285',
        image: '',
      },
      {
        name: '181.FM Christmas Mix',
        url: 'https://radio.dubbeh.net/stations/181-fm-christmas-mix-12115',
        image: '',
      },
    ],
  };
}

// ===== Visual Editor =====
class ChristmasRadioCardEditor extends HTMLElement {
  constructor() {
    super();
    this._config = christmasRadioDefaultConfig();
    this._hass = null;
  }

  setConfig(config) {
    this._config = {
      ...christmasRadioDefaultConfig(),
      ...config,
      stations: (config && config.stations) ? [...config.stations] : [],
    };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
  }

  _fireChanged() {
    this.dispatchEvent(
      new CustomEvent('config-changed', {
        detail: { config: this._config },
      })
    );
  }

  _setField(key, value) {
    this._config = { ...this._config, [key]: value };
    this._fireChanged();
  }

  _addStation() {
    this._config.stations.push({ name: 'New Station', url: '', image: '' });
    this._fireChanged();
    this._render();
  }

  _removeStation(index) {
    this._config.stations.splice(index, 1);
    this._fireChanged();
    this._render();
  }

  _moveStation(index, dir) {
    const newIndex = index + dir;
    if (newIndex < 0 || newIndex >= this._config.stations.length) return;
    const stations = this._config.stations;
    const tmp = stations[index];
    stations[index] = stations[newIndex];
    stations[newIndex] = tmp;
    this._fireChanged();
    this._render();
  }

  _updateStation(index, field, value) {
    if (!this._config.stations[index]) return;
    this._config.stations[index][field] = value;
    this._fireChanged();
  }

  _render() {
    this.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'cr-editor';

    const generalSection = document.createElement('div');
    generalSection.className = 'cr-editor-section';
    const gh = document.createElement('h3');
    gh.textContent = 'General';
    generalSection.appendChild(gh);

    generalSection.appendChild(this._makeTextField('Title', this._config.title, (v) => this._setField('title', v)));
    generalSection.appendChild(this._makeTextField('Subtitle', this._config.subtitle, (v) => this._setField('subtitle', v)));
    generalSection.appendChild(this._makeTextField('Default Image URL (shown when no station selected)', this._config.default_image || '', (v) => this._setField('default_image', v)));
    generalSection.appendChild(this._makeToggle('Auto-play when station selected', this._config.auto_play !== false, (v) => this._setField('auto_play', v)));
    generalSection.appendChild(this._makeToggle('Auto-select first station on load', this._config.auto_play_first === true, (v) => this._setField('auto_play_first', v)));
    root.appendChild(generalSection);

    const stationsSection = document.createElement('div');
    stationsSection.className = 'cr-editor-section';
    const sh = document.createElement('h3');
    sh.textContent = `Stations (${this._config.stations.length})`;
    stationsSection.appendChild(sh);

    this._config.stations.forEach((station, index) => {
      const stationRow = document.createElement('div');
      stationRow.className = 'cr-station-row';

      const header = document.createElement('div');
      header.className = 'cr-station-header';
      header.textContent = `Station ${index + 1}`;
      const controls = document.createElement('div');
      controls.className = 'cr-station-controls';

      const upBtn = document.createElement('button');
      upBtn.textContent = '\u25B2';
      upBtn.title = 'Move up';
      upBtn.className = 'cr-move-btn';
      upBtn.disabled = index === 0;
      upBtn.addEventListener('click', () => this._moveStation(index, -1));
      controls.appendChild(upBtn);

      const downBtn = document.createElement('button');
      downBtn.textContent = '\u25BC';
      downBtn.title = 'Move down';
      downBtn.className = 'cr-move-btn';
      downBtn.disabled = index === this._config.stations.length - 1;
      downBtn.addEventListener('click', () => this._moveStation(index, 1));
      controls.appendChild(downBtn);

      const removeBtn = document.createElement('button');
      removeBtn.textContent = '\u2715';
      removeBtn.title = 'Remove station';
      removeBtn.className = 'cr-remove-btn';
      removeBtn.addEventListener('click', () => this._removeStation(index));
      controls.appendChild(removeBtn);

      header.appendChild(controls);
      stationRow.appendChild(header);

      stationRow.appendChild(this._makeTextField('Name', station.name, (v) => this._updateStation(index, 'name', v)));
      stationRow.appendChild(this._makeTextField('Stream URL', station.url, (v) => this._updateStation(index, 'url', v)));
      stationRow.appendChild(this._makeTextField('Image URL (optional)', station.image || '', (v) => this._updateStation(index, 'image', v)));

      if (station.image) {
        const preview = document.createElement('img');
        preview.src = station.image;
        preview.className = 'cr-station-preview';
        preview.onerror = () => { preview.style.display = 'none'; };
        stationRow.appendChild(preview);
      }

      stationsSection.appendChild(stationRow);
    });

    const addBtn = document.createElement('button');
    addBtn.textContent = '+ Add Station';
    addBtn.className = 'cr-add-btn';
    addBtn.addEventListener('click', () => this._addStation());
    stationsSection.appendChild(addBtn);
    root.appendChild(stationsSection);

    const style = document.createElement('style');
    style.textContent = `
.cr-editor { padding: 16px; display: flex; flex-direction: column; gap: 16px; }
.cr-editor-section { display: flex; flex-direction: column; gap: 8px; }
.cr-editor-section h3 { margin: 0 0 4px 0; font-size: 14px; font-weight: 600; color: var(--primary-text-color); border-bottom: 1px solid var(--divider-color); padding-bottom: 4px; }
.cr-field { display: flex; flex-direction: column; gap: 4px; }
.cr-field label { font-size: 12px; color: var(--secondary-text-color); font-weight: 500; }
.cr-field input[type="text"] { padding: 8px; border: 1px solid var(--divider-color); border-radius: 4px; background: var(--card-background-color); color: var(--primary-text-color); font-size: 14px; width: 100%; box-sizing: border-box; }
.cr-toggle { display: flex; align-items: center; gap: 8px; }
.cr-toggle input[type="checkbox"] { width: 18px; height: 18px; }
.cr-toggle label { font-size: 14px; color: var(--primary-text-color); cursor: pointer; }
.cr-station-row { border: 1px solid var(--divider-color); border-radius: 8px; padding: 12px; display: flex; flex-direction: column; gap: 8px; background: var(--secondary-background-color, rgba(0,0,0,0.03)); }
.cr-station-header { display: flex; justify-content: space-between; align-items: center; font-size: 12px; font-weight: 600; color: var(--secondary-text-color); }
.cr-station-controls { display: flex; gap: 4px; }
.cr-move-btn, .cr-remove-btn { border: 1px solid var(--divider-color); border-radius: 4px; background: var(--card-background-color); color: var(--primary-text-color); cursor: pointer; padding: 4px 8px; font-size: 12px; }
.cr-move-btn:disabled { opacity: 0.4; cursor: default; }
.cr-remove-btn { color: var(--error-color, #f44336); }
.cr-move-btn:hover:not(:disabled), .cr-remove-btn:hover:not(:disabled) { background: var(--divider-color); }
.cr-add-btn { padding: 10px 16px; border: 2px dashed var(--divider-color); border-radius: 8px; background: transparent; color: var(--primary-color); cursor: pointer; font-size: 14px; font-weight: 600; margin-top: 4px; }
.cr-add-btn:hover { background: var(--divider-color); }
.cr-station-preview { width: 100%; max-height: 80px; object-fit: contain; border-radius: 4px; border: 1px solid var(--divider-color); }
    `;
    root.appendChild(style);
    this.appendChild(root);
  }

  _makeTextField(label, value, onChange) {
    const wrap = document.createElement('div');
    wrap.className = 'cr-field';
    const lbl = document.createElement('label');
    lbl.textContent = label;
    wrap.appendChild(lbl);
    const input = document.createElement('input');
    input.type = 'text';
    input.value = value || '';
    input.addEventListener('change', () => onChange(input.value));
    wrap.appendChild(input);
    return wrap;
  }

  _makeToggle(label, checked, onChange) {
    const wrap = document.createElement('div');
    wrap.className = 'cr-toggle';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = checked;
    cb.id = 'cr-toggle-' + Math.random().toString(36).substr(2, 9);
    cb.addEventListener('change', () => onChange(cb.checked));
    const lbl = document.createElement('label');
    lbl.htmlFor = cb.id;
    lbl.textContent = label;
    wrap.appendChild(cb);
    wrap.appendChild(lbl);
    return wrap;
  }
}

// ===== Main Card =====
class ChristmasRadioCard extends HTMLElement {
  constructor() {
    super();
    this._hass = null;
    this._config = christmasRadioDefaultConfig();
    this._selectedIndex = -1;
    this._lastRendered = '';
    this._hassReady = false;
    this._autoPlayFirstDone = false;
  }

  static getConfigElement() { return document.createElement('christmas-radio-card-editor'); }
  static getStubConfig() { return christmasRadioDefaultConfig(); }

  setConfig(config) {
    this._config = { ...christmasRadioDefaultConfig(), ...config, stations: (config && config.stations) ? [...config.stations] : [] };
    this._selectedIndex = -1;
    this._autoPlayFirstDone = false;
    this._lastRendered = '';
    if (this._hass) this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._hassReady) {
      this._hassReady = true;
      this._render();
    }
  }

  getCardSize() { return 4; }

  connectedCallback() { this._render(); this._setupScaler(); }
  disconnectedCallback() {
    const audio = this.querySelector('#cr-audio');
    if (audio) { audio.pause(); audio.src = ''; }
    if (this._scalerObserver) this._scalerObserver.disconnect();
  }

  _scalerObserver = null;
  _setupScaler() {
    if (this._scalerObserver) return;
    this._scalerObserver = new ResizeObserver(() => {
      const root = this.querySelector('.cr-root');
      if (!root) return;
      const width = this.clientWidth || this.offsetWidth;
      const scale = Math.min(1, width / 400);
      root.style.zoom = String(scale);
    });
    this._scalerObserver.observe(this);
  }

  _render() {
    if (!this._config.stations || this._config.stations.length === 0) {
      this.innerHTML = '<div style="padding:24px;color:var(--secondary-text-color);text-align:center;">No stations configured. Add stations in the card editor.</div>';
      return;
    }
    const html = `<style>${this._getStyles()}</style><div class="cr-root">${this._buildHeader()}${this._buildAudioPlayer()}${this._buildStationGrid()}</div>`;
    if (this._lastRendered !== html) {
      this._lastRendered = html;
      this.innerHTML = html;
      this._setupScaler();
      this._attachListeners();
      this._setupAudioErrorHandler();
      if (this._config.auto_play_first === true && !this._autoPlayFirstDone && this._config.stations.length > 0) {
        this._autoPlayFirstDone = true;
        setTimeout(() => this._selectStation(0), 100);
      }
    }
  }

  _buildHeader() {
    const station = this._selectedIndex >= 0 ? this._config.stations[this._selectedIndex] : null;
    const imageName = station && station.image ? station.image : this._config.default_image;
    const displayName = station ? station.name : this._config.title;
    const displaySub = station ? 'Now Playing' : this._config.subtitle || '';
    return `<div class="cr-header"><div class="cr-image-wrap"><img id="cr-station-image" src="${this._escapeAttr(imageName)}" class="cr-image" alt="${this._escapeAttr(displayName)}" onerror="this.onerror=null;this.src='${this._escapeAttr(this._config.default_image)}';"/>${this._selectedIndex >= 0 ? '<div class="cr-playing-badge"></div>' : ''}</div><div class="cr-header-text"><div class="cr-title" id="cr-station-name">${this._escapeHtml(displayName)}</div><div class="cr-subtitle">${this._escapeHtml(displaySub)}</div></div></div>`;
  }

  _buildAudioPlayer() {
    const station = this._selectedIndex >= 0 ? this._config.stations[this._selectedIndex] : null;
    const src = station ? station.url : '';
    return `<div class="cr-audio-wrap"><audio id="cr-audio" controls preload="none" ${src ? `src="${this._escapeAttr(src)}"` : ''} style="width:100%;"></audio><div class="cr-audio-error" style="display:none;"></div></div>`;
  }

  _buildStationGrid() {
    const buttons = this._config.stations.map((station, index) => {
      const isSelected = index === this._selectedIndex;
      const hasImage = !!station.image;
      const btnImage = hasImage ? station.image : this._config.default_image;
      return `<button type="button" class="cr-station-btn ${isSelected ? 'cr-selected' : ''}" data-index="${index}">${hasImage ? `<img src="${this._escapeAttr(btnImage)}" class="cr-btn-image" alt="" onerror="this.style.display='none';"/>` : ''}<span class="cr-btn-name">${this._escapeHtml(station.name)}</span>${isSelected ? '<span class="cr-btn-indicator"></span>' : ''}</button>`;
    }).join('');
    const openLink = this._selectedIndex >= 0 ? `<a href="${this._escapeAttr(this._config.stations[this._selectedIndex].url)}" target="_blank" class="cr-open-link">Open ${this._escapeHtml(this._config.stations[this._selectedIndex].name)} in new tab</a>` : '';
    return `<div class="cr-stations-wrap"><div class="cr-stations-grid">${buttons}</div>${openLink}</div>`;
  }

  _selectStation(index) {
    if (index < 0 || index >= this._config.stations.length) return;
    this._selectedIndex = index;
    const station = this._config.stations[index];
    const imgEl = this.querySelector('#cr-station-image');
    if (imgEl) { imgEl.src = station.image || this._config.default_image; imgEl.alt = station.name; }
    const imgWrap = this.querySelector('.cr-image-wrap');
    if (imgWrap && !imgWrap.querySelector('.cr-playing-badge')) {
      const badge = document.createElement('div');
      badge.className = 'cr-playing-badge';
      imgWrap.appendChild(badge);
    }
    const nameEl = this.querySelector('#cr-station-name');
    if (nameEl) nameEl.textContent = station.name;
    const subEl = this.querySelector('.cr-subtitle');
    if (subEl) subEl.textContent = 'Now Playing';
    const errEl = this.querySelector('.cr-audio-error');
    if (errEl) errEl.style.display = 'none';
    const audio = this.querySelector('#cr-audio');
    if (audio) {
      let streamUrl = station.url;
      if (streamUrl.startsWith('http://') && window.location.protocol === 'https:') {
        streamUrl = 'https://' + streamUrl.substring(7);
      }
      audio.src = streamUrl;
      audio.load();
      if (this._config.auto_play !== false) {
        audio.play().catch(() => {});
      }
    }
    const gridWrap = this.querySelector('.cr-stations-wrap');
    if (gridWrap) gridWrap.outerHTML = this._buildStationGrid();
    this._attachListeners();
    this._lastRendered = `<style>${this._getStyles()}</style>\n<div class="cr-root">\n  ${this._buildHeader()}\n  ${this._buildAudioPlayer()}\n  ${this._buildStationGrid()}\n</div>`;
  }

  _setupAudioErrorHandler() {
    const audio = this.querySelector('#cr-audio');
    if (!audio || audio._crErrorBound) return;
    audio._crErrorBound = true;
    audio.addEventListener('error', () => {
      const errEl = this.querySelector('.cr-audio-error');
      if (errEl) {
        errEl.style.display = 'block';
        const station = this._selectedIndex >= 0 ? this._config.stations[this._selectedIndex] : null;
        if (station) {
          const isHttp = station.url.startsWith('http://');
          const isHttpsPage = window.location.protocol === 'https:';
          errEl.innerHTML = 'Stream failed to load.' + (isHttp && isHttpsPage ? ' This stream uses HTTP which is blocked on HTTPS pages. Try opening in a new tab, or find an HTTPS stream URL.' : ' The station may be offline or the URL may be invalid.');
        }
      }
    });
    audio.addEventListener('playing', () => {
      const errEl = this.querySelector('.cr-audio-error');
      if (errEl) errEl.style.display = 'none';
    });
  }

  _attachListeners() {
    this.querySelectorAll('.cr-station-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const index = parseInt(btn.dataset.index, 10);
        this._selectStation(index);
      });
    });
  }

  _escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }

  _escapeAttr(str) {
    if (!str) return '';
    return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }

  _getStyles() {
    return `
.cr-root { font-family: 'Inter', 'Roboto', 'Segoe UI', sans-serif; padding: 16px; background: var(--card-background-color, #1a1a2e); border-radius: 12px; border: 1px solid var(--divider-color, rgba(255,255,255,0.1)); display: flex; flex-direction: column; gap: 14px; }
.cr-header { display: flex; align-items: center; gap: 14px; }
.cr-image-wrap { position: relative; flex-shrink: 0; }
.cr-image { width: 72px; height: 72px; border-radius: 10px; object-fit: cover; border: 2px solid var(--divider-color, rgba(255,255,255,0.15)); transition: opacity 0.3s ease; }
.cr-playing-badge { position: absolute; bottom: -2px; right: -2px; width: 18px; height: 18px; background: #dc2626; border: 2px solid var(--card-background-color, #1a1a2e); border-radius: 50%; animation: cr-pulse 1.5s ease-in-out infinite; }
@keyframes cr-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.6; transform: scale(0.85); } }
.cr-header-text { flex: 1; min-width: 0; }
.cr-title { font-size: 18px; font-weight: 700; color: var(--primary-text-color, #e4e4ec); margin-bottom: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cr-subtitle { font-size: 12px; color: var(--secondary-text-color, #9898a8); font-weight: 500; }
.cr-audio-wrap { width: 100%; }
.cr-audio-wrap audio { width: 100%; height: 36px; border-radius: 8px; }
.cr-audio-error { margin-top: 6px; padding: 8px 12px; border-radius: 6px; background: rgba(220, 38, 38, 0.12); border: 1px solid rgba(220, 38, 38, 0.3); color: #fca5a5; font-size: 12px; line-height: 1.4; }
.cr-stations-wrap { display: flex; flex-direction: column; gap: 10px; }
.cr-stations-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 8px; }
.cr-station-btn { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px 8px; border: 2px solid var(--divider-color, rgba(255,255,255,0.1)); border-radius: 10px; background: var(--secondary-background-color, rgba(255,255,255,0.03)); color: var(--primary-text-color, #e4e4ec); cursor: pointer; transition: all 0.2s ease; font-family: inherit; font-size: 12px; font-weight: 600; text-align: center; position: relative; overflow: hidden; }
.cr-station-btn:hover { border-color: var(--primary-color, #a855f7); background: var(--divider-color, rgba(255,255,255,0.08)); transform: translateY(-1px); }
.cr-station-btn.cr-selected { border-color: #dc2626; background: rgba(220, 38, 38, 0.12); box-shadow: 0 0 12px rgba(220, 38, 38, 0.3); }
.cr-btn-image { width: 40px; height: 40px; border-radius: 8px; object-fit: cover; flex-shrink: 0; }
.cr-btn-name { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; text-overflow: ellipsis; line-height: 1.3; word-break: break-word; }
.cr-btn-indicator { position: absolute; top: 6px; right: 6px; width: 8px; height: 8px; background: #dc2626; border-radius: 50%; animation: cr-pulse 1.5s ease-in-out infinite; }
.cr-open-link { display: inline-block; padding: 6px 12px; border-radius: 6px; background: var(--primary-color, #a855f7); color: #fff; text-decoration: none; font-size: 12px; font-weight: 600; transition: opacity 0.2s ease; align-self: flex-start; }
.cr-open-link:hover { opacity: 0.85; }
    `;
  }
}

customElements.define('christmas-radio-card-editor', ChristmasRadioCardEditor);
customElements.define('christmas-radio-card', ChristmasRadioCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'christmas-radio-card',
  name: 'Christmas Radio Card',
  description: 'Radio station player with dynamic station images, audio controls, and a configurable station list',
  preview: true,
});
