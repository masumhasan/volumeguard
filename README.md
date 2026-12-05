# Volume Guard

Set your volume once. Volume Guard lowers loud scenes (songs, action) and raises quiet dialogue so movies and series stay at the level you chose, with no more reaching for the volume knob.

Everything runs locally in your browser. No account, no analytics, no network requests. See [PRIVACY.md](PRIVACY.md).

## Status

Version 0.1.0: a working MVP for Chrome and Edge (Manifest V3). Not yet published to a store.

| Works                                                                                    | Not built yet                                         |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Same-origin / blob (MSE) / CORS-enabled `<video>` and `<audio>`, including iframes       | Firefox / Safari                                      |
| Target volume, presets (Night / Normal / Cinema), reaction speed, boost and reduction caps | In-page floating widget, onboarding flow, A/B compare |
| Per-site "always on", pause for 15 minutes, keyboard shortcut (Alt+Shift+V), dark/light   | Dialogue-aware boosting, store listing                |
| **Compatibility mode** for Netflix, Prime Video and other DRM / cross-origin video (experimental, see below) |                                                       |

### DRM and cross-origin video

Browsers hand Web Audio _silence_ for DRM-protected and cross-origin (no CORS) media, and attaching to a video cannot be undone. In normal mode Volume Guard therefore detects these videos and leaves playback completely untouched; the popup says why.

For those pages the popup offers **Compatibility mode**. It captures the whole tab's audio (`chrome.tabCapture`), levels it in an offscreen document and plays it back. It asks for two extra permissions, `tabCapture` and `offscreen`, only when you turn it on, and it may add a small delay to the sound.

**Netflix, Prime Video and other streaming sites (OTT).** All of them use DRM, so compatibility mode is the way Volume Guard levels them:

1. Open the site, click the Volume Guard icon and press **Turn on** under Compatibility mode (once: Chrome asks for the permission). The popup offers it straight away on known services (Netflix, Prime Video / Amazon, Disney+, Hotstar, Max, Hulu, Peacock, Paramount+, Apple TV+, Crunchyroll, SonyLIV, ZEE5, JioCinema, MUBI) and on any page where a video turns out to be protected.
2. The site is remembered. Next time, just open the popup on that site (or press **Alt+Shift+C**) and capture starts by itself. Chrome only allows tab capture after you invoke the extension on the tab, so it cannot start with no click at all.
3. Press **Turn off** (or Alt+Shift+C again) to stop and forget the site. On remembered sites the in-page path stands down, so audio is never levelled twice.

> Compatibility mode is **experimental**. Its levelling is covered by automated tests, but Chrome's real tab-capture handoff and behaviour on real DRM sites (Netflix, Prime Video, Disney+, Hotstar) must be checked by hand. Follow [docs/qa.md](docs/qa.md).

## Install

No build needed. Chrome or Edge 114 or newer:

1. [Download volumeguard.zip](https://volumeguard.github.io/releases/volumeguard.zip).
2. Unzip it. You get a folder called `volumeguard`; keep it somewhere permanent, the browser loads the extension from it.
3. Open the browser's extensions page: `chrome://extensions` (Edge: `edge://extensions`).
4. Turn on **Developer mode**.
5. Click **Load unpacked**.
6. Select the unzipped `volumeguard` folder (the one that contains `manifest.json`).

## Install from source (development)

Requires Node.js 22 or newer.

```bash
npm install
npm run build        # outputs dist/
```

Then follow steps 3 to 6 above, selecting `dist/` instead of the unzipped folder.

After installing, open a page with a video, click the Volume Guard icon and press play. The popup shows the live source loudness, the correction being applied and whether the page is supported. Turn on **Always on for this site** to keep it running on every visit; that asks for permission for that site only.

## Develop

```bash
npm run dev          # rebuild on change (then reload the extension in chrome://extensions)
npm run check        # typecheck + lint + format check + unit tests + build
npm test             # unit tests (Vitest)
npm run e2e          # end-to-end tests (Playwright + Chromium); needs a prior build
npm run package      # zip dist/ for store upload
```

First run of the e2e tests: `npx playwright install chromium`.

On Windows use PowerShell or a standard terminal. Vitest fails under Git Bash because of path conversion.

## How it works

1. A content script finds `<video>` and `<audio>` elements. Once one is genuinely playing and passes a safety check, it is routed through a Web Audio graph.
2. The graph measures the source loudness (K-weighted, 400 ms momentary window). A pure controller decides the gain: fast attack when a scene gets loud, slow release when it gets quiet, a dead band, a slew limit and boost/reduction caps.
3. A limiter after the gain stage catches sudden peaks. Bypass restores the untouched signal path.
4. For blocked pages, Compatibility mode feeds the captured tab audio into the same graph from an offscreen document.

## Project layout

| Path                      | What lives there                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------- |
| `src/dsp/`                | Pure loudness maths and gain controller (no DOM, no Web Audio)                        |
| `src/audio/`              | The Web Audio graph shared by both processing paths                                   |
| `src/content/`            | Page script: media discovery, safety pre-check, per-element state machine             |
| `src/background/`         | Service worker: injection, per-site registration, shortcut, compatibility-mode control |
| `src/offscreen/`          | Compatibility mode: tab-capture sessions                                              |
| `src/ui/`                 | Popup and options pages                                                               |
| `src/shared/`             | Settings, message validation, storage access, i18n                                    |
| `public/`                 | Manifest, HTML, CSS, icons and `_locales` copied into `dist/`                         |
| `tests/unit`, `tests/e2e` | Vitest unit tests and Playwright end-to-end tests                                     |

## Documentation

- [CLAUDE.md](CLAUDE.md): commands, architecture and constraints for contributors and coding agents.
- [docs/adr/0001-architecture.md](docs/adr/0001-architecture.md): key decisions and known limits.
- [docs/qa.md](docs/qa.md): manual test and listening checklist.
- [SECURITY.md](SECURITY.md) and [PRIVACY.md](PRIVACY.md): threat model, permissions and data handling.
- [CHANGELOG.md](CHANGELOG.md): what changed in each version.

## Security

Minimal permissions, per-site host access requested at runtime, no remote code, no network, every message validated, and a fail-safe that never mutes or alters media it cannot process. Details are in [SECURITY.md](SECURITY.md).

## License

Not yet chosen.
