# Aventage Faceplate Card

A Home Assistant Lovelace card that looks like the front panel of a Yamaha **AVENTAGE** receiver: input and volume knobs, the glowing front display, scene buttons, inputs, sound programs, tone, playback, Zone 2 and a remote section (menu, cursor keys, Enter/Return).
Built for the [Yamaha (YNCA)](https://github.com/mvdwetering/yamaha_ynca) integration, tested with an RX-A810.

*Deutsch weiter unten.*

![Screenshot](docs/screenshot.png)

## Features

- **Tablet layout** (full front panel) and **phone layout** (display, volume, inputs). `layout: auto` switches by card width.
- **One entity to set up**: give it the main zone `media_player`. Scene buttons, Pure Direct, bass/treble, volume in dB and Zone 2 are found automatically on the same receiver.
- Inputs and sound programs come from the receiver itself (`source_list`, `sound_mode_list`), nothing hard-coded.
- **Remote section**: MENU (on-screen menu), TOP MENU, POP-UP, cursor pad with ENTER, OPTION, DISPLAY and RETURN, sent over the network via the YNCA `remote` entity (no infrared). Arrow keys repeat while held. Shown in both layouts.
- Visual editor, English and German.
- **Every button is a normal Home Assistant action**, so anything you can press on the card you can use in an automation (see the table below).

## Installation

**Marketplace (Home Assistant 2026.11 and newer)**
1. Settings → Marketplace → *Add from link* → `https://github.com/stefanharm/aventage-faceplate-card` (type *Dashboard*).
2. Install *Aventage Faceplate Card*, reload the browser.

**HACS (Home Assistant before 2026.11)**
HACS → ⋮ → *Custom repositories* → the same link, type *Dashboard* → download → reload the browser.

**Manual**
Copy `dist/aventage-faceplate-card.js` to `/config/www/` and add it as a dashboard resource (`/local/aventage-faceplate-card.js`, type *JavaScript module*).

**Receiver entities**
Install and set up *Yamaha (YNCA)* (Marketplace or HACS). Its bass/treble entities are disabled by default: enable *Speaker bass* and *Speaker treble* under Settings → Entities if you want the tone controls.

## Configuration

```yaml
type: custom:aventage-faceplate-card
entity: media_player.rx_a810_main
```

| Option | Default | Description |
|---|---|---|
| `entity` | – | **Required.** Main zone `media_player`. |
| `name` | device name | Text shown next to AVENTAGE. |
| `layout` | `auto` | `auto`, `tablet` or `phone`. Auto uses the phone layout below 700 px card width. |
| `zone2_entity` | auto | Zone 2 `media_player`, if auto-detection picks the wrong one. |
| `hide_sources` | `[]` | Inputs to hide, e.g. `[AV5, AV6, PHONO]`. |
| `source_names` | `{}` | Rename inputs, e.g. `{HDMI1: Blu-ray, AV1: TV}`. The real name is still used for switching. |
| `show_scenes` / `show_sound` / `show_playback` / `show_zone2` / `show_remote` | `true` | Show or hide a section. |
| `load_font` | `true` | Loads the display font *Share Tech Mono* from Google Fonts. Set `false` to stay offline (a system monospace font is used). |
| `volume_db_entity`, `bass_entity`, `treble_entity`, `pure_direct_entity`, `remote_entity` | auto | Override auto-detection. `remote_entity` is the YNCA `remote` the remote section sends to (default: the one on the main zone device). |

## Use every button in automations

The card only calls standard actions, so the same thing works in any automation or script:

| Card button | Action |
|---|---|
| Power | `media_player.turn_on` / `media_player.turn_off` |
| Volume − / + | `media_player.volume_down` / `media_player.volume_up` |
| Set volume in dB | `number.set_value` on the `…_volume_db` entity |
| Mute | `media_player.volume_mute` with `is_volume_muted: true/false` |
| Input button, input knob ‹ › | `media_player.select_source` with `source: HDMI1` |
| Scene button | `button.press` on the scene button entity |
| Sound program | `media_player.select_sound_mode` with `sound_mode: 7ch Stereo` |
| Pure Direct | `switch.turn_on` / `switch.turn_off` / `switch.toggle` |
| Bass / Treble | `number.set_value` on `…_speaker_bass` / `…_speaker_treble` |
| Previous / Play-Pause / Next | `media_player.media_previous_track` / `media_play_pause` / `media_next_track` |
| Zone 2 power, input, volume | same `media_player` actions on the Zone 2 entity |
| Remote: MENU, TOP MENU, POP-UP, arrows, ENTER, OPTION, DISPLAY, RETURN | `remote.send_command` with `command: on_screen` / `top_menu` / `popup_menu` / `up` / `down` / `left` / `right` / `enter` / `option` / `display` / `return` |

Example:

```yaml
action: media_player.select_source
target:
  entity_id: media_player.rx_a810_main
data:
  source: NET RADIO
```

Open the on-screen menu:

```yaml
action: remote.send_command
target:
  entity_id: remote.rx_a810_main_remote
data:
  command: on_screen
```

---

## Deutsch

Eine Lovelace-Karte im Look der Front eines Yamaha-**AVENTAGE**-Receivers: Eingangs- und Lautstärkeknopf, leuchtendes Display, Szenen, Eingänge, Klangprogramme, Bass/Höhen, Wiedergabe, Zone 2 und Fernbedienung (Menü, Steuerkreuz, Enter/Zurück). Für die Integration [Yamaha (YNCA)](https://github.com/mvdwetering/yamaha_ynca), getestet mit einem RX-A810.

**Installation:** Einstellungen → Marketplace → *Add from link* → `https://github.com/stefanharm/aventage-faceplate-card` (Typ *Dashboard*) → installieren → Browser neu laden. Vor HA 2026.11 genauso über HACS → *Benutzerdefinierte Repositories*. Bei YNCA *Speaker bass* und *Speaker treble* unter Einstellungen → Entitäten aktivieren, sonst bleibt die Klangregelung leer.

**Einrichten:** Nur den `media_player` der Hauptzone angeben, alles andere findet die Karte selbst. Mit `layout: auto` wechselt sie bei schmaler Karte (< 700 px) auf das Handy-Layout. Alle Optionen stehen in der Tabelle oben.

**Automationen:** Jede Taste der Karte ist eine normale Home-Assistant-Aktion (Tabelle oben), z. B. Eingang wählen mit `media_player.select_source`, Szene mit `button.press`, Pure Direct mit `switch.toggle`. Damit lässt sich alles, was die Karte kann, auch in Automationen und Skripten verwenden.

**Fernbedienung:** Der Bereich *Fernbedienung* sendet über die YNCA-Remote-Entität per Netzwerk (`remote.send_command`, z. B. `on_screen` für das Receiver-Menü, `up`/`down`/`left`/`right`, `enter`, `return`). Die Pfeiltasten wiederholen, solange man sie gedrückt hält. Ausblenden mit `show_remote: false`, andere Remote (z. B. Zone 2) mit `remote_entity`. Ein/Aus, Lautstärke und Stumm sitzen wie bisher auf der Front.

## License

MIT
