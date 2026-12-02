# Christmas Radio Card — Home Assistant Lovelace Card

A festive radio station player card for Home Assistant dashboards. Add your
favorite Christmas radio stations, give each one a logo/image, and let your
family switch stations with a tap. The station image updates dynamically when
you select a station.

> **Version 1.0.0** — initial HACS release. See
> [Version History](#version-history) for details.

## Features

- **Dynamic station images** — each station can have its own logo/artwork that
  updates in the card header when selected
- **Visual editor** — add, remove, reorder, and edit stations directly in the
  HA card config UI (no YAML needed)
- **Native HTML5 audio player** — play/pause/volume controls, no popups
- **Auto-play** — optionally auto-play when a station is selected
- **Auto-select first station** — optionally load the first station on card init
- **HTTP to HTTPS upgrade** — automatically upgrades HTTP stream URLs to HTTPS
  when HA is served over HTTPS (fixes mixed-content blocking)
- **Stream error handling** — shows a friendly error message if a stream fails
  to load (offline, invalid URL, or HTTP blocked on HTTPS)
- **Station thumbnails** — each station button shows its logo
- **Selected station highlighting** — red border + glow on the active station
- **"Open in new tab" link** — for when a stream won't play in the card
- **Responsive** — card scales down on small screens, station grid auto-wraps
- **Theme-aware** — uses HA CSS variables for light/dark theme support

## Installation

### Via HACS (recommended)

1. In HACS, go to **Frontend → ⋮ → Custom repositories**
2. Add this repo URL: `https://github.com/Kn-weather/Christmas-radio-card`
   - Category: **Frontend** (Lovelace)
3. Click **Download** on "Christmas Radio Card"
4. The resource is added automatically by HACS
5. Refresh your dashboard (no HA restart needed for frontend cards)

### Manual

1. Copy `christmas-radio-card.js` to `/config/www/`
2. Add as a Lovelace resource:
   - URL: `/local/christmas-radio-card.js?v=1.0.0`
   - Type: **JavaScript module**
3. Refresh your dashboard

## Usage

### Via Visual Editor

1. Edit dashboard → Add Card → Christmas Radio Card
2. Set title, subtitle, and default image
3. Add stations with name, stream URL, and optional image URL
4. Toggle auto-play and auto-select first station

### Via YAML

```yaml
type: custom:christmas-radio-card
title: Christmas Radio Stations
subtitle: Select a station below to load or open
default_image: https://example.com/default.jpg
auto_play: true
auto_play_first: false
stations:
  - name: Christmas Movie Hits
    url: https://0nlineradio.radioho.st/0r-christmas-movie-hits/mp3-192?ref=radiobrowser
    image: https://example.com/movie-hits.jpg
  - name: Christmas FM Classics
    url: https://christmasfm.cdnstream1.com/2550_128.mp3
    image: https://example.com/fm-classics.jpg
  - name: 181.FM Christmas Standards
    url: http://listen.181fm.com/181-xstandards_128k.mp3
    image: ''
```

## Finding Stream URLs and Images

- **Stream URLs**: Search for stations on
  [radio-browser.info](https://www.radio-browser.info/) — search for
  "christmas" and copy the stream URL.
- **Station images**: Right-click a station's logo on their website →
  "Copy Image Address" → paste into the Image URL field.

## Tips

- Some browsers block autoplay with sound. If audio doesn't start automatically,
  click the play button on the audio player once. After that, switching
  stations auto-plays normally.
- HTTP streams are automatically upgraded to HTTPS when HA is served over
  HTTPS. If a stream still fails, use the "Open in new tab" link to test it
  directly.

## Version History

| Version | Changes |
|---------|---------|
| **1.0.0** | Initial HACS release. Dynamic station images, visual editor with add/remove/reorder, auto-play, auto-select first station, HTTP-to-HTTPS upgrade, stream error handling, station thumbnails, selected-station highlighting, responsive layout, theme-aware styling. |

## HACS / Repository Notes

- **Repository type**: Frontend (Lovelace card)
- **HACS manifest**: `hacs.json` in repo root with `filename: christmas-radio-card.js`
- **Card file**: `christmas-radio-card.js` in repo root (`content_in_root: true` by default for plugin repos)
- **Minimum HA version**: 2024.1.0
- **No dependencies** — pure JavaScript, no build step, no Python

## License

Provided as-is for personal Home Assistant use.
