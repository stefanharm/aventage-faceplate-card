/*
 * Aventage Faceplate Card
 * Home Assistant Lovelace card styled after the Yamaha AVENTAGE front panel.
 * Works with the "Yamaha (YNCA)" integration (and, reduced, with any media_player).
 * https://github.com/stefanharm/aventage-faceplate-card
 * MIT License
 */

const CARD_VERSION = "0.2.1";
const PHONE_BREAKPOINT = 700; // px card width below which the phone layout is used

const STRINGS = {
  en: {
    main_zone: "MAIN ZONE",
    input: "INPUT",
    volume: "VOLUME",
    volume_lbl: "Volume",
    inputs: "INPUT",
    sound: "SOUND",
    playback: "PLAYBACK",
    zone2: "ZONE 2",
    on: "On",
    off: "Off",
    standby: "STANDBY",
    unavailable: "UNAVAILABLE",
    bass: "Bass",
    treble: "Treble",
    mute: "MUTE",
    unmute: "MUTE \u2013 OFF",
    power: "Power",
    prev_input: "Previous input",
    next_input: "Next input",
    vol_down: "Volume down",
    vol_up: "Volume up",
    prev_track: "Previous",
    next_track: "Next",
    play_pause: "Play/Pause",
    source: "Input",
    no_entity: "Entity not found",
    cfg_entity: "Receiver (main zone media player)",
    cfg_name: "Name (optional)",
    cfg_layout: "Layout",
    cfg_zone2_entity: "Zone 2 media player (optional, auto-detected)",
    cfg_hide_sources: "Hide inputs",
    cfg_sections: "Sections",
    cfg_show_scenes: "Scene buttons",
    cfg_show_sound: "Sound programs & tone",
    cfg_show_playback: "Playback",
    cfg_show_zone2: "Zone 2",
    cfg_load_font: "Load display font (Google Fonts)",
    cfg_show_remote: "Remote (menu & navigation)",
    cfg_remote_entity: "Remote entity (optional, auto-detected)",
    remote: "REMOTE",
    menu: "MENU",
    top_menu: "TOP MENU",
    popup_menu: "POP-UP",
    option: "OPTION",
    ret: "RETURN",
    enter: "ENTER",
    display: "DISPLAY",
    up: "Up",
    down: "Down",
    left: "Left",
    right: "Right",
    send_failed: "Sending failed",
    layout_auto: "Automatic",
    layout_tablet: "Tablet",
    layout_phone: "Phone",
  },
  de: {
    main_zone: "MAIN ZONE",
    input: "INPUT",
    volume: "VOLUME",
    volume_lbl: "Lautst\u00e4rke",
    inputs: "EINGANG",
    sound: "KLANG",
    playback: "WIEDERGABE",
    zone2: "ZONE 2",
    on: "Ein",
    off: "Aus",
    standby: "STANDBY",
    unavailable: "NICHT VERF\u00dcGBAR",
    bass: "Bass",
    treble: "H\u00f6hen",
    mute: "STUMM",
    unmute: "STUMM \u2013 AUFHEBEN",
    power: "Ein/Aus",
    prev_input: "Vorheriger Eingang",
    next_input: "N\u00e4chster Eingang",
    vol_down: "Leiser",
    vol_up: "Lauter",
    prev_track: "Zur\u00fcck",
    next_track: "Weiter",
    play_pause: "Wiedergabe/Pause",
    source: "Eingang",
    no_entity: "Entit\u00e4t nicht gefunden",
    cfg_entity: "Receiver (Media-Player der Hauptzone)",
    cfg_name: "Name (optional)",
    cfg_layout: "Layout",
    cfg_zone2_entity: "Media-Player Zone 2 (optional, wird automatisch erkannt)",
    cfg_hide_sources: "Eing\u00e4nge ausblenden",
    cfg_sections: "Bereiche",
    cfg_show_scenes: "Szenen-Tasten",
    cfg_show_sound: "Klangprogramme & Klangregelung",
    cfg_show_playback: "Wiedergabe",
    cfg_show_zone2: "Zone 2",
    cfg_load_font: "Display-Schrift laden (Google Fonts)",
    cfg_show_remote: "Fernbedienung (Men\u00fc & Navigation)",
    cfg_remote_entity: "Remote-Entit\u00e4t (optional, wird automatisch erkannt)",
    remote: "FERNBEDIENUNG",
    menu: "MEN\u00dc",
    top_menu: "TOP MENU",
    popup_menu: "POP-UP",
    option: "OPTION",
    ret: "ZUR\u00dcCK",
    enter: "ENTER",
    display: "DISPLAY",
    up: "Hoch",
    down: "Runter",
    left: "Links",
    right: "Rechts",
    send_failed: "Senden fehlgeschlagen",
    layout_auto: "Automatisch",
    layout_tablet: "Tablet",
    layout_phone: "Handy",
  },
};

const DEFAULTS = {
  layout: "auto",
  show_scenes: true,
  show_sound: true,
  show_playback: true,
  show_zone2: true,
  show_remote: true,
  load_font: true,
  hide_sources: [],
  source_names: {},
};

const ICONS = {
  power: '<path d="M12 3v9"/><path d="M6.3 6.8a8 8 0 1 0 11.4 0"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l4 6M21 9l-4 6"/>',
  prev: '<path d="M19 5L9 12l10 7z"/><path d="M5 5v14"/>',
  next: '<path d="M5 5l10 7-10 7z"/><path d="M19 5v14"/>',
  play: '<path d="M7 5l12 7-12 7z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  left: '<path d="M15 6l-6 6 6 6"/>',
  right: '<path d="M9 6l6 6-6 6"/>',
  back: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
};

// Remote commands (yamaha_ynca remote.send_command) that repeat while held
const REMOTE_REPEAT = new Set(["up", "down", "left", "right"]);

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const svg = (name, size = 18, color = "currentColor") =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

let fontLoaded = false;
function loadFont() {
  if (fontLoaded || document.getElementById("aventage-faceplate-font")) return;
  fontLoaded = true;
  const link = document.createElement("link");
  link.id = "aventage-faceplate-font";
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Share+Tech+Mono&display=swap";
  document.head.appendChild(link);
}

const STYLE = `
:host{display:block}
ha-card{background:#0b0c0e;color:#d9dde3;border-radius:var(--ha-card-border-radius,12px);overflow:hidden;
  font-family:Inter,var(--ha-font-family-body,Roboto),system-ui,sans-serif}
.wrap{padding:24px;display:flex;flex-direction:column;gap:18px}
.mono{font-family:'Share Tech Mono','DejaVu Sans Mono',Consolas,monospace}
button{font-family:inherit;cursor:pointer;color:#d9dde3;background:#1d2024;border:1px solid #3a3f46;border-radius:10px;
  -webkit-tap-highlight-color:transparent;transition:background .15s,border-color .15s}
button:hover{background:#25292e}
button:active{background:#2c3137}
button:disabled{opacity:.4;cursor:default}
button:focus-visible{outline:2px solid #4fb8ff;outline-offset:2px}
.head{display:flex;justify-content:space-between;align-items:center;gap:12px}
.brand{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}
.brand b{font-size:20px;letter-spacing:4px;color:#f2f4f7}
.brand span{font-size:12px;letter-spacing:3px;color:#9aa3ad}
.status{display:flex;gap:8px;align-items:center;font-size:12px;color:#9aa3ad}
.dot{width:8px;height:8px;border-radius:50%}
.panel{background:#16181b;border:1px solid #2a2e33;border-radius:16px;box-shadow:inset 0 1px 0 #2f343a}
.label{font-size:11px;letter-spacing:2px;color:#9aa3ad}
.front{padding:24px 28px;display:flex;align-items:center;gap:28px}
.side{display:flex;flex-direction:column;align-items:center;gap:12px;width:170px;flex:none}
.round{width:56px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;padding:0}
.pill{height:56px;padding:0 14px;border-radius:28px;font-size:12px;letter-spacing:2px}
.knob{width:140px;height:140px;border-radius:50%;background:#202327;border:1px solid #3a3f46;
  box-shadow:inset 0 2px 8px #000,0 6px 16px #0008;display:flex;align-items:center;justify-content:center}
.knob .cap{width:110px;height:110px;border-radius:50%;background:#2a2e33;border:1px solid #444a52;display:flex;justify-content:center;
  transition:transform .25s}
.knob .mark{width:4px;height:15px;margin-top:8px;border-radius:2px;background:#cfd6de}
.row{display:flex;gap:10px}
.sq{width:46px;height:44px;font-size:20px;display:flex;align-items:center;justify-content:center;padding:0}
.center{flex:1;min-width:0;display:flex;flex-direction:column;gap:16px}
.vfd{background:#050607;border:1px solid #23272c;border-radius:10px;padding:20px 24px;min-height:150px;box-sizing:border-box;
  display:flex;flex-direction:column;justify-content:space-between;gap:8px}
.vfd .top,.vfd .mid{display:flex;justify-content:space-between;gap:16px}
.vfd .top{font-size:14px;letter-spacing:2px;opacity:.85}
.vfd .mid{align-items:flex-end}
.vfd .src{font-size:52px;letter-spacing:4px;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.vfd .vol{font-size:38px;letter-spacing:2px;line-height:1;white-space:nowrap}
.vfd .trk{font-size:14px;letter-spacing:2px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:17px}
.grid{display:grid;gap:8px}
.chip{height:44px;border-radius:9px;font-size:12px;letter-spacing:.4px;padding:0 4px;color:#c3c9d0;border-color:#2f343a;
  overflow:hidden;line-height:1.15;word-break:break-word}
.chip.on{background:#14303f;border-color:#2c6a8a;color:#9fdcff}
.lower{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:18px}
.box{padding:18px;display:flex;flex-direction:column;gap:12px;min-width:0}
.stack{display:flex;flex-direction:column;gap:18px;min-width:0}
.tone{display:flex;align-items:center;gap:10px;font-size:13px}
.tone span:first-child{width:52px;color:#9aa3ad}
.tone .v{flex:1;text-align:center;font-size:16px}
.tone button{width:34px;height:34px;padding:0}
.track{font-size:14px;color:#f2f4f7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:18px}
.tbtn{flex:1;height:44px;display:flex;align-items:center;justify-content:center;padding:0}
.tbtn.main{background:#14303f;border-color:#2c6a8a;color:#9fdcff}
.kv{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:13px;color:#9aa3ad}
.kv>span:last-child{color:#d9dde3}
.small{height:32px;padding:0 14px;border-radius:16px;font-size:12px}
.small.on{background:#14303f;border-color:#2c6a8a;color:#9fdcff}
select{background:#1d2024;color:#d9dde3;border:1px solid #3a3f46;border-radius:8px;height:32px;padding:0 8px;font:inherit;font-size:12px;max-width:60%}
.z2v{display:flex;gap:6px;align-items:center}
.z2v button{width:32px;height:32px;padding:0}
.warn{padding:16px;color:#ffb4b4}
.lower.r4{grid-template-columns:1.3fr 1fr 1fr 1fr}
.rrow{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.rrow button{height:36px;border-radius:18px;font-size:11px;letter-spacing:1px;padding:0 4px;white-space:nowrap;overflow:hidden;
  display:flex;align-items:center;justify-content:center;gap:4px}
.rrow .menu{background:#14303f;border-color:#2c6a8a;color:#9fdcff}
.dpad{position:relative;width:184px;height:184px;margin:4px auto;border-radius:50%;background:#202327;border:1px solid #3a3f46;
  box-shadow:inset 0 2px 8px #000,0 6px 16px #0008;flex:none}
.dpad button{position:absolute;padding:0;border:none;background:transparent;display:flex;align-items:center;justify-content:center;border-radius:50%;color:#cfd6de}
.dpad button:hover,.dpad button.held{background:#2c3137}
.dpad .up,.dpad .down{left:62px;width:60px;height:56px}
.dpad .left,.dpad .right{top:62px;width:56px;height:60px}
.dpad .up{top:3px}.dpad .down{bottom:3px}.dpad .left{left:3px}.dpad .right{right:3px}
.dpad .enter{left:52px;top:52px;width:80px;height:80px;background:#2a2e33;border:1px solid #444a52;font-size:12px;letter-spacing:2px;color:#f2f4f7}
.dpad .enter:hover,.dpad .enter.held{background:#14303f;border-color:#2c6a8a;color:#9fdcff}
.rerr{font-size:11px;color:#ffb4b4;text-align:center}
/* phone */
.phone .wrap{padding:20px 16px;gap:14px}
.phone .vfd{min-height:124px;padding:14px 16px}
.phone .vfd .top,.phone .vfd .trk{font-size:12px}
.phone .vfd .src{font-size:36px;letter-spacing:3px}
.phone .vfd .vol{font-size:28px}
.pvol{display:flex;align-items:center;gap:12px}
.pvol button{width:72px;height:64px;font-size:30px;border-radius:12px;padding:0;color:#f2f4f7}
.pvol .v{flex:1;text-align:center;font-size:30px;color:#f2f4f7}
.pmute{height:44px;display:flex;align-items:center;justify-content:center;gap:8px;font-size:13px;letter-spacing:2px}
.pmute.on{background:#3a1d1d;border-color:#7a3434;color:#ffb4b4}
.phone .chip{height:40px;font-size:11px;padding:0 4px}
@media (max-width:1100px){.lower,.lower.r4{grid-template-columns:1fr 1fr}.lower .stack{grid-column:span 2;flex-direction:row}.lower .stack>*{flex:1}}
`;

class AventageFaceplateCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._width = 0;
    this._sig = "";
    this.shadowRoot.addEventListener("click", (ev) => this._onClick(ev));
    this.shadowRoot.addEventListener("change", (ev) => this._onChange(ev));
    this.shadowRoot.addEventListener("pointerdown", (ev) => this._onRemoteDown(ev));
    this.shadowRoot.addEventListener("contextmenu", (ev) => {
      if (ev.target.closest?.("[data-r]")) ev.preventDefault();
    });
    this._stopRepeat = this._stopRepeat.bind(this);
  }

  /* ---------- HA card API ---------- */

  static getConfigForm() {
    return {
      schema: [
        { name: "entity", required: true, selector: { entity: { domain: "media_player" } } },
        { name: "name", selector: { text: {} } },
        {
          name: "layout",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "auto", label: "Auto / Automatisch" },
                { value: "tablet", label: "Tablet" },
                { value: "phone", label: "Phone / Handy" },
              ],
            },
          },
        },
        { name: "zone2_entity", selector: { entity: { domain: "media_player" } } },
        { name: "hide_sources", selector: { text: { multiple: true } } },
        { name: "remote_entity", selector: { entity: { domain: "remote" } } },
        {
          type: "expandable",
          name: "",
          title: "Sections / Bereiche",
          schema: [
            { name: "show_scenes", default: true, selector: { boolean: {} } },
            { name: "show_sound", default: true, selector: { boolean: {} } },
            { name: "show_playback", default: true, selector: { boolean: {} } },
            { name: "show_zone2", default: true, selector: { boolean: {} } },
            { name: "show_remote", default: true, selector: { boolean: {} } },
            { name: "load_font", default: true, selector: { boolean: {} } },
          ],
        },
      ],
      computeLabel: (schema) => {
        const lang = (document.querySelector("home-assistant")?.hass?.language || "en").startsWith("de") ? "de" : "en";
        return STRINGS[lang]["cfg_" + schema.name] || schema.name;
      },
    };
  }

  static getStubConfig(hass) {
    const reg = hass?.entities || {};
    const ynca = Object.values(reg).find((e) => e.platform === "yamaha_ynca" && e.entity_id.startsWith("media_player."));
    const any = Object.keys(hass?.states || {}).find((id) => id.startsWith("media_player."));
    return { entity: ynca?.entity_id || any || "media_player.rx_a810_main" };
  }

  setConfig(config) {
    if (!config || !config.entity) throw new Error("entity is required (media_player of the main zone)");
    this._config = { ...DEFAULTS, ...config };
    if (this._config.load_font) loadFont();
    this._disc = null;
    this._sig = "";
    this._render();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first || this._regSize !== Object.keys(hass.entities || {}).length) {
      this._disc = null;
      this._regSize = Object.keys(hass.entities || {}).length;
    }
    const sig = this._signature();
    if (sig !== this._sig) {
      this._sig = sig;
      this._render();
    }
  }

  getCardSize() {
    const r = this._config?.show_remote && this._hass && this._discover().remote;
    return this._isPhone() ? (r ? 15 : 10) : 13;
  }

  getGridOptions() {
    return { columns: "full", min_columns: 6, rows: "auto" };
  }

  connectedCallback() {
    if (!this._ro && window.ResizeObserver) {
      this._ro = new ResizeObserver((entries) => {
        const w = Math.round(entries[0].contentRect.width);
        const wasPhone = this._isPhone();
        this._width = w;
        if (wasPhone !== this._isPhone()) this._render();
      });
      this._ro.observe(this);
    }
  }

  disconnectedCallback() {
    this._stopRepeat();
    if (this._ro) {
      this._ro.disconnect();
      this._ro = null;
    }
  }

  /* ---------- helpers ---------- */

  _t(key) {
    const lang = (this._hass?.locale?.language || this._hass?.language || "en").startsWith("de") ? "de" : "en";
    return STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
  }

  _isPhone() {
    const l = this._config?.layout;
    if (l === "phone") return true;
    if (l === "tablet") return false;
    return this._width > 0 && this._width < PHONE_BREAKPOINT;
  }

  _st(id) {
    return id ? this._hass?.states?.[id] : undefined;
  }

  /** Find the related entities of the receiver via the entity/device registry. */
  _discover() {
    if (this._disc) return this._disc;
    const h = this._hass;
    const c = this._config;
    const reg = h.entities || {};
    const mainEntry = reg[c.entity];
    const dev = mainEntry?.device_id;
    const same = dev ? Object.values(reg).filter((e) => e.device_id === dev && !e.hidden) : [];
    const pick = (domain, ...suffixes) =>
      same.find((e) => e.entity_id.startsWith(domain + ".") && suffixes.some((s) => e.entity_id.endsWith(s)))?.entity_id;

    const devName = dev ? h.devices?.[dev]?.name_by_user || h.devices?.[dev]?.name || "" : "";
    const scenes = same
      .filter((e) => e.entity_id.startsWith("button.") && !e.entity_category)
      .map((e) => e.entity_id);

    let zone2 = c.zone2_entity;
    if (!zone2 && dev) {
      const entries = h.devices?.[dev]?.config_entries || [];
      const others = Object.values(reg).filter(
        (e) =>
          e.entity_id.startsWith("media_player.") &&
          e.device_id &&
          e.device_id !== dev &&
          (h.devices?.[e.device_id]?.config_entries || []).some((ce) => entries.includes(ce))
      );
      zone2 = (others.find((e) => /zone_?2/.test(e.entity_id)) || others[0])?.entity_id;
    }
    let zone2VolDb;
    if (zone2) {
      const z2dev = reg[zone2]?.device_id;
      zone2VolDb = Object.values(reg).find(
        (e) => e.device_id === z2dev && e.entity_id.startsWith("number.") && e.entity_id.endsWith("_volume_db")
      )?.entity_id;
    }

    this._disc = {
      devName,
      scenes,
      volDb: c.volume_db_entity || pick("number", "_volume_db"),
      bass: c.bass_entity || pick("number", "_speaker_bass", "_bass"),
      treble: c.treble_entity || pick("number", "_speaker_treble", "_treble"),
      pure: c.pure_direct_entity || pick("switch", "_pure_direct"),
      enhancer: pick("switch", "_compressed_music_enhancer"),
      dsp3d: pick("switch", "_cinema_dsp_3d_mode"),
      remote: c.remote_entity || same.find((e) => e.entity_id.startsWith("remote."))?.entity_id,
      zone2,
      zone2VolDb,
    };
    return this._disc;
  }

  _signature() {
    if (!this._hass || !this._config) return "";
    const d = this._discover();
    const ids = [this._config.entity, d.volDb, d.bass, d.treble, d.pure, d.enhancer, d.dsp3d, d.zone2, d.zone2VolDb, d.remote, ...d.scenes];
    return ids
      .map((id) => {
        const s = this._st(id);
        return s ? id + s.state + JSON.stringify(s.attributes) : id;
      })
      .join("|") + "|" + this._hass.language + "|" + (this._remoteErr || "");
  }

  _call(domain, service, data) {
    this._hass.callService(domain, service, data);
  }

  /* ---------- actions ---------- */

  _onClick(ev) {
    const r = ev.target.closest("[data-r]");
    if (r) {
      // pointer presses are sent on pointerdown; a click without a pointer (keyboard) is sent here
      if (ev.detail === 0 && !r.disabled && this._hass) this._sendRemote(r.dataset.r);
      return;
    }
    const b = ev.target.closest("[data-a]");
    if (!b || b.disabled || !this._hass) return;
    const a = b.dataset.a;
    const v = b.dataset.v;
    const main = this._config.entity;
    const s = this._st(main);
    const d = this._discover();
    const on = s && s.state !== "off" && s.state !== "unavailable" && s.state !== "standby";
    const sources = this._sources(s);
    const step = (id, dir) => {
      const n = this._st(id);
      if (!n) return;
      const st = Number(n.attributes.step) || 0.5;
      const min = Number(n.attributes.min ?? -6);
      const max = Number(n.attributes.max ?? 6);
      const val = Math.min(max, Math.max(min, Number(n.state) + dir * st));
      this._call("number", "set_value", { entity_id: id, value: val });
    };
    switch (a) {
      case "power":
        this._call("media_player", on ? "turn_off" : "turn_on", { entity_id: main });
        break;
      case "volup":
        this._call("media_player", "volume_up", { entity_id: main });
        break;
      case "voldown":
        this._call("media_player", "volume_down", { entity_id: main });
        break;
      case "mute":
        this._call("media_player", "volume_mute", { entity_id: main, is_volume_muted: !s?.attributes?.is_volume_muted });
        break;
      case "source":
        this._call("media_player", "select_source", { entity_id: main, source: v });
        break;
      case "srcprev":
      case "srcnext": {
        if (!sources.length) break;
        const i = sources.indexOf(s?.attributes?.source);
        const n = a === "srcnext" ? (i + 1) % sources.length : (i - 1 + sources.length) % sources.length;
        this._call("media_player", "select_source", { entity_id: main, source: sources[n] });
        break;
      }
      case "scene":
        this._call("button", "press", { entity_id: v });
        break;
      case "mode":
        this._call("media_player", "select_sound_mode", { entity_id: main, sound_mode: v });
        break;
      case "pure":
        this._call("switch", "toggle", { entity_id: d.pure });
        break;
      case "bassup":
        step(d.bass, 1);
        break;
      case "bassdown":
        step(d.bass, -1);
        break;
      case "trebup":
        step(d.treble, 1);
        break;
      case "trebdown":
        step(d.treble, -1);
        break;
      case "prevtrack":
        this._call("media_player", "media_previous_track", { entity_id: main });
        break;
      case "nexttrack":
        this._call("media_player", "media_next_track", { entity_id: main });
        break;
      case "playpause":
        this._call("media_player", "media_play_pause", { entity_id: main });
        break;
      case "z2power": {
        const z = this._st(d.zone2);
        this._call("media_player", z && z.state !== "off" ? "turn_off" : "turn_on", { entity_id: d.zone2 });
        break;
      }
      case "z2volup":
        this._call("media_player", "volume_up", { entity_id: d.zone2 });
        break;
      case "z2voldown":
        this._call("media_player", "volume_down", { entity_id: d.zone2 });
        break;
    }
  }

  /** Remote buttons send on pointerdown (like a real remote); the arrows repeat while held. */
  _onRemoteDown(ev) {
    const b = ev.target.closest?.("[data-r]");
    if (!b || b.disabled || !this._hass || (ev.button != null && ev.button !== 0)) return;
    ev.preventDefault();
    const cmd = b.dataset.r;
    this._stopRepeat();
    this._held = b;
    b.classList.add("held");
    this._sendRemote(cmd);
    if (navigator.vibrate) navigator.vibrate(15);
    if (REMOTE_REPEAT.has(cmd)) {
      this._repStart = setTimeout(() => {
        this._repTimer = setInterval(() => this._sendRemote(cmd), 220);
      }, 450);
    }
    window.addEventListener("pointerup", this._stopRepeat);
    window.addEventListener("pointercancel", this._stopRepeat);
    b.addEventListener("pointerleave", this._stopRepeat, { once: true });
  }

  _stopRepeat() {
    clearTimeout(this._repStart);
    clearInterval(this._repTimer);
    this._repStart = this._repTimer = null;
    if (this._held) this._held.classList.remove("held");
    this._held = null;
    window.removeEventListener("pointerup", this._stopRepeat);
    window.removeEventListener("pointercancel", this._stopRepeat);
  }

  _sendRemote(cmd) {
    const id = this._discover().remote;
    if (!id) return;
    Promise.resolve(this._hass.callService("remote", "send_command", { entity_id: id, command: cmd }))
      .then(() => this._setRemoteErr(""))
      .catch((e) => this._setRemoteErr(`${this._t("send_failed")}: ${e?.message || e}`));
  }

  _setRemoteErr(text) {
    if ((this._remoteErr || "") === text) return;
    this._remoteErr = text;
    this._sig = this._signature();
    this._render();
  }

  _onChange(ev) {
    const t = ev.target;
    if (t.dataset?.a === "z2source" && this._hass) {
      this._call("media_player", "select_source", { entity_id: this._discover().zone2, source: t.value });
    }
  }

  /* ---------- view model ---------- */

  _sources(s) {
    const hide = (this._config.hide_sources || []).map((x) => String(x).toLowerCase());
    return (s?.attributes?.source_list || []).filter((x) => !hide.includes(String(x).toLowerCase()));
  }

  _srcName(x) {
    return this._config.source_names?.[x] ?? x;
  }

  _model() {
    const c = this._config;
    const d = this._discover();
    const s = this._st(c.entity);
    const avail = s && s.state !== "unavailable";
    const on = avail && s.state !== "off" && s.state !== "standby";
    const at = s?.attributes || {};
    const vdb = this._st(d.volDb);
    let volText = "";
    if (vdb && !isNaN(Number(vdb.state))) volText = Number(vdb.state).toFixed(1);
    else if (at.volume_level != null) volText = Math.round(at.volume_level * 100) + "%";
    const volUnit = vdb && !isNaN(Number(vdb.state)) ? " dB" : "";
    const pureOn = this._st(d.pure)?.state === "on";
    const z2 = this._st(d.zone2);
    const flags = [];
    if (on && at.is_volume_muted) flags.push("MUTE");
    if (on && this._st(d.enhancer)?.state === "on") flags.push("ENHANCER");
    if (on && this._st(d.dsp3d)?.state === "on") flags.push("3D");
    if (z2 && z2.state !== "off" && z2.state !== "unavailable") flags.push("ZONE2");
    const track = [at.media_artist, at.media_title].filter(Boolean).join(" \u2013 ") || at.media_channel || at.media_album_name || "";
    const sources = this._sources(s);
    const idx = Math.max(0, sources.indexOf(at.source));
    const vl = at.volume_level ?? 0.4;
    return {
      s,
      d,
      avail,
      on,
      at,
      name: c.name || d.devName || at.friendly_name || "Yamaha",
      volText,
      volUnit,
      pureOn,
      flags: flags.join("  "),
      prog: on ? (pureOn ? "PURE DIRECT" : String(at.sound_mode || "").toUpperCase()) : "",
      displaySrc: !avail ? this._t("unavailable") : on ? this._srcName(at.source || "") : this._t("standby"),
      displayVol: on ? (at.is_volume_muted ? "MUTE" : volText) : "",
      track: on ? track : "",
      sources,
      inputRot: sources.length > 1 ? Math.round((idx / (sources.length - 1)) * 270 - 135) : 0,
      volRot: Math.round(vl * 270 - 135),
      vfd: on ? "#bfe9ff" : "#2a3440",
      glow: on ? "0 0 8px #4fb8ff99" : "none",
      dot: !avail ? "#e05252" : on ? "#5fd38d" : "#6b7280",
      playing: s?.state === "playing",
      z2,
    };
  }

  /* ---------- rendering ---------- */

  _render() {
    if (!this._config) return;
    const root = this.shadowRoot;
    if (!this._hass) {
      root.innerHTML = `<style>${STYLE}</style><ha-card><div class="wrap"></div></ha-card>`;
      return;
    }
    const m = this._model();
    if (!m.s) {
      root.innerHTML = `<style>${STYLE}</style><ha-card><div class="warn">${esc(this._t("no_entity"))}: ${esc(this._config.entity)}</div></ha-card>`;
      return;
    }
    const phone = this._isPhone();
    root.innerHTML = `<style>${STYLE}</style><ha-card class="${phone ? "phone" : ""}">${phone ? this._phone(m) : this._tablet(m)}</ha-card>`;
  }

  _display(m) {
    return `<div class="vfd mono" style="color:${m.vfd};text-shadow:${m.glow}">
      <div class="top"><span>${esc(m.prog)}</span><span>${esc(m.flags)}</span></div>
      <div class="mid"><span class="src">${esc(m.displaySrc)}</span><span class="vol">${esc(m.displayVol)}</span></div>
      <div class="trk">${m.track ? (m.playing ? "\u25b6 " : "") + esc(m.track) : ""}</div>
    </div>`;
  }

  _chips(list, active, action, valueFn = (x) => x, labelFn = (x) => x) {
    return list
      .map(
        (x) =>
          `<button class="chip${x === active ? " on" : ""}" data-a="${action}" data-v="${esc(valueFn(x))}" title="${esc(labelFn(x))}">${esc(labelFn(x))}</button>`
      )
      .join("");
  }

  _remoteBox(m) {
    const id = m.d.remote;
    if (!this._config.show_remote || !id) return "";
    const rs = this._st(id);
    const dis = m.on && rs && rs.state !== "unavailable" ? "" : "disabled";
    const btn = (cmd, label, inner, cls = "") =>
      `<button class="${cls}" data-r="${cmd}" aria-label="${esc(label)}" title="${esc(label)}" ${dis}>${inner}</button>`;
    return `<div class="panel box"><span class="label">${this._t("remote")}</span>
      <div class="rrow">
        ${btn("top_menu", this._t("top_menu"), this._t("top_menu"))}
        ${btn("on_screen", this._t("menu"), this._t("menu"), "menu")}
        ${btn("popup_menu", this._t("popup_menu"), this._t("popup_menu"))}
      </div>
      <div class="dpad">
        ${btn("up", this._t("up"), svg("up", 26), "up")}
        ${btn("left", this._t("left"), svg("left", 26), "left")}
        ${btn("enter", this._t("enter"), this._t("enter"), "enter")}
        ${btn("right", this._t("right"), svg("right", 26), "right")}
        ${btn("down", this._t("down"), svg("down", 26), "down")}
      </div>
      <div class="rrow">
        ${btn("option", this._t("option"), this._t("option"))}
        ${btn("display", this._t("display"), this._t("display"))}
        ${btn("return", this._t("ret"), svg("back", 14) + this._t("ret"))}
      </div>
      ${this._remoteErr ? `<div class="rerr">${esc(this._remoteErr)}</div>` : ""}
    </div>`;
  }

  _sceneLabel(id, devName) {
    const fn = this._st(id)?.attributes?.friendly_name || id;
    return devName && fn.startsWith(devName) ? fn.slice(devName.length).trim() : fn;
  }

  _tablet(m) {
    const c = this._config;
    const d = m.d;
    const dis = m.avail ? "" : "disabled";
    const scenes = c.show_scenes && d.scenes.length
      ? `<div class="grid" style="grid-template-columns:repeat(${Math.min(4, d.scenes.length)},minmax(0,1fr))">${d.scenes
          .map((id) => `<button class="chip" data-a="scene" data-v="${esc(id)}" ${dis}>${esc(this._sceneLabel(id, d.devName))}</button>`)
          .join("")}</div>`
      : "";
    const modes = m.at.sound_mode_list || [];
    const bassS = this._st(d.bass);
    const trebS = this._st(d.treble);
    const fmt = (st) => (st && !isNaN(Number(st.state)) ? (Number(st.state) > 0 ? "+" : "") + Number(st.state).toFixed(1) + " dB" : "\u2013");
    const soundBox =
      c.show_sound && (modes.length || bassS || trebS)
        ? `<div class="panel box"><span class="label">${this._t("sound")}</span>
        ${modes.length ? `<div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));max-height:236px;overflow:auto">${this._chips(modes, m.pureOn ? null : m.at.sound_mode, "mode")}</div>` : ""}
        ${bassS ? `<div class="tone"><span>${this._t("bass")}</span><button data-a="bassdown" aria-label="${this._t("bass")} \u2212" ${dis}>\u2212</button><span class="v mono">${fmt(bassS)}</span><button data-a="bassup" aria-label="${this._t("bass")} +" ${dis}>+</button></div>` : ""}
        ${trebS ? `<div class="tone"><span>${this._t("treble")}</span><button data-a="trebdown" aria-label="${this._t("treble")} \u2212" ${dis}>\u2212</button><span class="v mono">${fmt(trebS)}</span><button data-a="trebup" aria-label="${this._t("treble")} +" ${dis}>+</button></div>` : ""}
      </div>`
        : "";
    const playBox = c.show_playback
      ? `<div class="panel box"><span class="label">${this._t("playback")}</span>
        <div class="track">${esc(m.track || "\u2013")}</div>
        <div class="row">
          <button class="tbtn" data-a="prevtrack" aria-label="${this._t("prev_track")}" ${dis}>${svg("prev")}</button>
          <button class="tbtn main" data-a="playpause" aria-label="${this._t("play_pause")}" ${dis}>${svg(m.playing ? "pause" : "play")}</button>
          <button class="tbtn" data-a="nexttrack" aria-label="${this._t("next_track")}" ${dis}>${svg("next")}</button>
        </div></div>`
      : "";
    const z2 = m.z2;
    const z2on = z2 && z2.state !== "off" && z2.state !== "unavailable";
    const z2vol = this._st(d.zone2VolDb);
    const z2Box =
      c.show_zone2 && z2
        ? `<div class="panel box">
        <div class="kv"><span class="label">${this._t("zone2")}</span>
          <button class="small${z2on ? " on" : ""}" data-a="z2power" ${z2.state === "unavailable" ? "disabled" : ""}>${z2on ? this._t("on") : this._t("off")}</button></div>
        <div class="kv"><span>${this._t("source")}</span>
          <select data-a="z2source" aria-label="${this._t("zone2")} ${this._t("source")}" ${z2on ? "" : "disabled"}>${(z2.attributes.source_list || [])
            .map((x) => `<option ${x === z2.attributes.source ? "selected" : ""} value="${esc(x)}">${esc(this._srcName(x))}</option>`)
            .join("")}</select></div>
        <div class="kv"><span>${this._t("volume_lbl")}</span><span class="z2v">
          <button data-a="z2voldown" aria-label="${this._t("zone2")} ${this._t("vol_down")}" ${z2on ? "" : "disabled"}>\u2212</button>
          <span class="mono">${z2vol && !isNaN(Number(z2vol.state)) ? Number(z2vol.state).toFixed(1) + " dB" : z2.attributes.volume_level != null ? Math.round(z2.attributes.volume_level * 100) + "%" : "\u2013"}</span>
          <button data-a="z2volup" aria-label="${this._t("zone2")} ${this._t("vol_up")}" ${z2on ? "" : "disabled"}>+</button></span></div>
      </div>`
        : "";
    const remoteBox = this._remoteBox(m);
    return `<div class="wrap">
      <div class="head">
        <div class="brand"><b>YAMAHA</b><span>AVENTAGE \u00b7 ${esc(m.name)}</span></div>
        <div class="status"><span class="dot" style="background:${m.dot}"></span><span>${esc(m.on ? this._t("on") : m.avail ? this._t("standby") : this._t("unavailable"))}</span></div>
      </div>
      <div class="panel front">
        <div class="side">
          <button class="round" data-a="power" aria-label="${this._t("power")}" ${dis}>${svg("power", 24, m.on ? "#9fdcff" : "#6b7280")}</button>
          <span class="label">${this._t("main_zone")}</span>
          <div class="knob"><div class="cap" style="transform:rotate(${m.inputRot}deg)"><div class="mark"></div></div></div>
          <div class="row">
            <button class="sq" data-a="srcprev" aria-label="${this._t("prev_input")}" ${dis}>\u2039</button>
            <button class="sq" data-a="srcnext" aria-label="${this._t("next_input")}" ${dis}>\u203a</button>
          </div>
          <span class="label">${this._t("input")}</span>
        </div>
        <div class="center">${this._display(m)}${scenes}</div>
        <div class="side">
          ${d.pure ? `<button class="pill" data-a="pure" style="color:${m.pureOn ? "#9fdcff" : "#9aa3ad"}" ${dis}>PURE DIRECT</button>` : `<div style="height:56px"></div>`}
          <span class="label mono">${esc(m.volText + m.volUnit)}</span>
          <div class="knob"><div class="cap" style="transform:rotate(${m.volRot}deg)"><div class="mark"></div></div></div>
          <div class="row">
            <button class="sq" data-a="voldown" aria-label="${this._t("vol_down")}" ${dis}>\u2212</button>
            <button class="sq" data-a="mute" aria-label="${this._t("mute")}" style="${m.at.is_volume_muted ? "background:#3a1d1d;border-color:#7a3434;color:#ffb4b4" : ""}" ${dis}>${svg("mute")}</button>
            <button class="sq" data-a="volup" aria-label="${this._t("vol_up")}" ${dis}>+</button>
          </div>
          <span class="label">${this._t("volume")}</span>
        </div>
      </div>
      <div class="lower${remoteBox ? " r4" : ""}">
        <div class="panel box"><span class="label">${this._t("inputs")}</span>
          <div class="grid" style="grid-template-columns:repeat(5,minmax(0,1fr))">${this._chips(m.sources, m.at.source, "source", (x) => x, (x) => this._srcName(x))}</div>
        </div>
        ${soundBox}
        ${remoteBox}
        ${playBox || z2Box ? `<div class="stack">${playBox}${z2Box}</div>` : ""}
      </div>
    </div>`;
  }

  _phone(m) {
    const dis = m.avail ? "" : "disabled";
    const muted = !!m.at.is_volume_muted;
    return `<div class="wrap">
      <div class="head">
        <div style="display:flex;flex-direction:column;gap:2px;min-width:0">
          <b style="font-size:18px;letter-spacing:4px;color:#f2f4f7">YAMAHA</b>
          <span class="label">${esc(m.name)} \u00b7 ${esc(m.on ? this._t("on") : m.avail ? this._t("standby") : this._t("unavailable"))}</span>
        </div>
        <button class="round" style="width:48px;height:48px" data-a="power" aria-label="${this._t("power")}" ${dis}>${svg("power", 22, m.on ? "#9fdcff" : "#6b7280")}</button>
      </div>
      ${this._display(m)}
      <div class="panel box">
        <span class="label">${this._t("volume")}</span>
        <div class="pvol">
          <button data-a="voldown" aria-label="${this._t("vol_down")}" ${dis}>\u2212</button>
          <span class="v mono">${esc(m.volText + m.volUnit)}</span>
          <button data-a="volup" aria-label="${this._t("vol_up")}" ${dis}>+</button>
        </div>
        <button class="pmute${muted ? " on" : ""}" data-a="mute" ${dis}>${svg("mute", 16)}<span>${muted ? this._t("unmute") : this._t("mute")}</span></button>
      </div>
      <div class="panel box">
        <span class="label">${this._t("inputs")}</span>
        <div class="grid" style="grid-template-columns:repeat(4,minmax(0,1fr))">${this._chips(m.sources, m.at.source, "source", (x) => x, (x) => this._srcName(x))}</div>
      </div>
      ${this._remoteBox(m)}
    </div>`;
  }
}

customElements.define("aventage-faceplate-card", AventageFaceplateCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "aventage-faceplate-card",
  name: "Aventage Faceplate Card",
  description: "Yamaha AVENTAGE front panel style control for YNCA receivers",
  preview: false,
  documentationURL: "https://github.com/stefanharm/aventage-faceplate-card",
});

console.info(`%c AVENTAGE-FACEPLATE-CARD %c ${CARD_VERSION} `, "color:#9fdcff;background:#050607;font-weight:700", "color:#050607;background:#9fdcff");
