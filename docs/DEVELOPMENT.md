# Local Development

## Start the game

Install Node.js 18 or newer. No npm install or internet connection is needed.

- On Windows, double-click `start-dev-server.bat`, or run it from Command Prompt.
- Or run `node tools/dev-server.cjs --open` from the repository directory.
- The server prints and opens `http://127.0.0.1:4173/`. Press **Ctrl+C** in the server window to stop it.

The server resolves the repository from its own location, so the checkout may be on another drive or in a path containing spaces. It binds only to localhost. Runtime JavaScript is grouped in `js/`, the stylesheet is in `css/`, maps remain in `maps/`, build/test/development scripts in `tools/`, and PWA scripts in `assets/pwa/`. The server serves the application scripts and stylesheets referenced by `index.html`, files under `assets/`, and JSON under `config/`; it does not expose repository metadata, documentation, test evidence, or arbitrary root files. Local responses use `Cache-Control: no-store` so edits appear on reload. If port 4173 is busy, use `node tools/dev-server.cjs --port 4174 --open`.

The local server is development-only and is not packaged by `build-site.cjs` or published to GitHub Pages. Phase 3 entity configuration uses `fetch()` for required JSON, so launch the game through this server; direct `file://` launch is not supported. The source page skips service-worker registration until a release build supplies its release identifier; use the PWA verification command for packaged offline/update checks.

## Hidden developer debug menu

Type lowercase **u, i, o** on a keyboard to open the developer debug menu. It remains hidden until the sequence is entered; the menu itself works with mouse, keyboard, and touch. **Teleport location** moves the current vehicle immediately to a Field Repair Post, Service Bay, Fuel Depot, Mud Proving Ground, river ford, or bridge without reloading the game. **Change vehicle** takes control of a selected operational vehicle already on the map; that vehicle keeps its position, condition, and fuel. **Swap vehicle** changes the type of the vehicle you are currently driving at your current position and heading; the other map vehicles stay where they are. The menu shell supports additional registered debug items as development needs grow. The sequence is keyboard-only and does not replace any gameplay controls.

Run `node tools/verify-browser.mjs --debug-menu` to exercise activation, all listed destination types, state-preserving teleport, direct vehicle selection, in-place vehicle type swap, touch input, and local and packaged paths.

## Current configuration and proposed migration

See [the configuration inventory and migration record](CONFIGURATION-MIGRATION-PLAN.md). The owner-approved per-entity JSON layout and the Phase 2/Phase 3 work are recorded there. Further migrations or changes to configuration ownership require a separate task authorization.
