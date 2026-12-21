# Iron Salvo

A top-down tactical tank game inspired by Bolo, using Blackwater Bay as a reference for movement, presentation and installable web application behavior.

**Project status:** All 55 River Farms buildings take localized damage and can collapse. The two barn types can open a drivable breach. The tractors and carts can be shoved, tipped, or wrecked, and the round hay bales can be scattered by the tank. Reload the page to reset the map. See [TASK.md](TASK.md) for the task record.

The tank accelerates and turns faster on firm ground than on grass. It carries its momentum across a road edge while adjusting to the ground under both tracks. [Terrain design](docs/TERRAIN.md)

On phone-sized and touch-first layouts, Fog of War is automatically switched off and disabled in Settings. This avoids fog rendering on a small viewport. Desktop retains the Fog of War setting.

## Launch the demonstration

Run [start-dev-server.bat](start-dev-server.bat) on Windows, or `node tools/dev-server.cjs --open` from the repository directory. Entity configuration loads from JSON with `fetch()`, so direct `file://` launch is not supported. Use WASD or the arrow keys to drive, move the mouse to aim, and click to fire a demonstration shot. On a touch viewport, use the two overlay sticks and tap the aim stick's center to fire. The camera selector provides north-up and hull-heading-up views. See [Local Development](docs/DEVELOPMENT.md) for server requirements and options.

## Install, play offline, and update

Open the [hosted game](https://guardst7.github.io/iron-salvo/) online. Choose **Install app** to open the browser's install prompt when available. On iPhone or iPad, use **Share → Add to Home Screen** in Safari. Wait for **Ready to play offline** before closing or disconnecting. The game checks for a new complete release when you reopen it, return to it, or reconnect. Choose **Update and restart** when you're ready to reset the current run. A waiting update can also take effect after closing all game windows and reopening.

In Brave on Windows, the install dialog offers **Add desktop shortcut** before you confirm. If Brave offers **Open in** another app for the Iron Salvo address, use a separate Brave profile to install Iron Salvo. This can happen when an installed web app covers the same address.

Pushes to `main` run the [Pages workflow](.github/workflows/pages.yml). It packages the runtime with `node build-site.cjs _site "$GITHUB_SHA"` and publishes it under `/iron-salvo/`. The worker verifies the contents of each file before marking the release ready. For local release verification, set `IRON_SALVO_CHROME` to your Chromium executable and run `node tools/verify-browser.mjs --pwa`. The check serves two builds under `/iron-salvo/` and exercises offline launch, touch controls, and an update.

For reproduction, [tools/prepare-art.ps1](tools/prepare-art.ps1) exports the runtime PNGs from [art-source/](art-source/). The automated Chromium checks use Node.js 22 or newer and an installed Chromium browser. Run `node tools/verify-browser.mjs` from the repository. Set `IRON_SALVO_CHROME` to the local executable if detection needs an override. The output goes to [evidence/](evidence/).

## Battlefield files

[River Farms](maps/river-farms.js) is the default battlefield. Each battlefield file registers a stable ID with the [map catalog](maps/catalog.js) and supplies bounds, spawn poses, paths, authored objects, and optional seeded scenery. Load a registered map with `?map=<id>` on the local server. To add a battlefield, register its descriptor in its own classic script and include that script after the catalog and before the game scripts in `index.html`.

The playable River Farms map spans 13,000 × 10,000 world units. From the starting farm, follow the main road west to the working farmstead or follow the narrower lane north to the village. The west road also loops north past the woodland cabin. Across the original bridge, the east hamlet connects to the southern farms, quarry, and woodland outpost.

The renderer prepares the visible area and an off-screen buffer that covers camera rotation. It replaces distant terrain chunks as the tank moves. The large verification map is supplied by the browser tests. Theater order and unlock rules remain open.

## Start here

| Document | Purpose |
|---|---|
| [AGENTS.md](AGENTS.md) | Mandatory project agent governance. |
| [DESIGN.md](DESIGN.md) | Authoritative approved design baseline and open decisions. |
| [TASK.md](TASK.md) | Current authorization, acceptance criteria and evidence. |
| [Handoff](HANDOFF.md) | Current state and next assignment. |
| [Architecture](docs/ARCHITECTURE.md) | Technical boundaries and Blackwater Bay reuse assessment. |
| [World simulation](docs/WORLD-SIMULATION.md) | Source-reviewed simulation and state architecture for world-first mechanics. |
| [Map objects](docs/MAP-OBJECTS.md) | Shared object design and phases for River Farms visual parity, solid contact, and later damage. |
| [Terrain and traversal](docs/TERRAIN.md) | Tank contact, roads, surface behavior, water and tracks/crops. |
| [Fuel guide](docs/FUEL-GUIDE.md) | Which vehicle to control for self-refueling, field transfers, depot service, and quick tank draining. |
| [Destruction](docs/DESTRUCTION.md) | Cause-specific damage states, collision changes and fire. |
| [Proving ground](docs/PROVING-GROUND.md) | Proposed enemy-free interaction stations and evidence gates. |
| [Gameplay and mechanics](docs/GAMEPLAY.md) | Established mechanics, candidate rules and design questions. |
| [Controls and camera](docs/CONTROLS.md) | Input, rotation, viewport and camera behavior. |
| [World and artwork](docs/ARTWORK.md) | Original asset pipeline, rendering conventions and quality evidence. |
| [Configuration](docs/CONFIGURATION.md) | Proposed configuration ownership and tuning approach. |
| [Local development](docs/DEVELOPMENT.md) | Portable local server startup, scope and shutdown. |
| [Configuration migration plan](docs/CONFIGURATION-MIGRATION-PLAN.md) | Owner-approved configuration design, inventory, and migration record. |
| [Testing and acceptance](docs/TESTING.md) | Direct verification methods and evidence requirements. |
| [Installation and releases](docs/RELEASE.md) | PWA and offline delivery requirements; proposed release process. |
| [Development roadmap](docs/ROADMAP.md) | Candidate work packages and dependencies, not authorization. |

## Document authority

The project owner determines objectives and approves material changes. AGENTS governs agent behavior, DESIGN governs the approved product baseline, and TASK governs authorized work. Supporting documents elaborate the baseline; any proposed or open detail is not a requirement or an instruction to implement. Resolve conflicts against the latest explicit owner-approved decision, then record the authorized change. Do not begin a new milestone merely because it appears in the roadmap.

## Project locations

- Working directory: `C:\Repos\iron-salvo`
- Read-only reference: `C:\Repos\blackwater-bay-enhanced-v2`
- Public reference: <https://github.com/guardst7/blackwater-bay>

Task 001 uses Canvas 2D; keep it as the incremental foundation. French countryside after D-Day is the owner’s setting direction under consideration; exact era details, factions, final artwork style, production engine, future maps, first release scope, licensing and deployment remain open. The proposed world-first roadmap does not authorize implementation.
