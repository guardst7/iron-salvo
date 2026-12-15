# Iron Salvo

A top-down tactical tank game inspired by Bolo, using Blackwater Bay as a reference for movement, presentation and installable web application behavior.

**Project status:** Task 001 is a local artwork and rendering feasibility demonstration. See [TASK.md](TASK.md) for the acceptance record.

## Launch the demonstration

Open [index.html](index.html) in a modern desktop browser. The page and its assets are ready to run together from the checkout. Use WASD or the arrow keys to drive, move the mouse to aim, and click to fire a demonstration shot. On a touch viewport, use the two overlay sticks and tap the aim stick's center to fire. The camera selector provides north-up and hull-heading-up views.

For reproduction, [tools/prepare-art.ps1](tools/prepare-art.ps1) exports the runtime PNGs from [art-source/](art-source/). The automated Chromium checks use Node.js 22 or newer and an installed Chromium browser. Run `node tools/verify-browser.mjs` from the repository. Set `IRON_SALVO_CHROME` to the local executable if detection needs an override. The output goes to [evidence/](evidence/).

## Battlefield files

[River Farms](maps/river-farms.js) is the default battlefield. Each battlefield file registers a stable ID with the [map catalog](maps/catalog.js) and supplies bounds, spawn poses, paths, authored objects, and optional seeded scenery. Load a registered map with `index.html?map=<id>`. To add a battlefield, register its descriptor in its own classic script and include that script after the catalog and before the game scripts in `index.html`. This preserves direct local launch without a server.

The playable River Farms map spans 13,000 × 10,000 world units. From the starting farm, follow the main road west to the working farmstead or follow the narrower lane north to the village. The west road also loops north past the woodland cabin. Across the original bridge, the east hamlet connects to the southern farms, quarry, and woodland outpost.

The renderer prepares the visible area and an off-screen buffer that covers camera rotation. It replaces distant terrain chunks as the tank moves. The large verification map is supplied by the browser tests. Theater order and unlock rules remain open.

## Start here

| Document | Purpose |
|---|---|
| [AGENTS.md](AGENTS.md) | Mandatory project agent governance. |
| [DESIGN.md](DESIGN.md) | Authoritative approved design baseline and open decisions. |
| [TASK.md](TASK.md) | Current authorization, acceptance criteria and evidence. |
| [Architecture](docs/ARCHITECTURE.md) | Proposed technical boundaries and Blackwater Bay reuse assessment. |
| [Gameplay and mechanics](docs/GAMEPLAY.md) | Established mechanics, candidate rules and design questions. |
| [Controls and camera](docs/CONTROLS.md) | Input, rotation, viewport and camera behavior. |
| [World and artwork](docs/ARTWORK.md) | Original asset pipeline, rendering conventions and quality evidence. |
| [Configuration](docs/CONFIGURATION.md) | Proposed configuration ownership and tuning approach. |
| [Testing and acceptance](docs/TESTING.md) | Direct verification methods and evidence requirements. |
| [Installation and releases](docs/RELEASE.md) | PWA and offline delivery requirements; proposed release process. |
| [Development roadmap](docs/ROADMAP.md) | Candidate work packages and dependencies, not authorization. |

## Document authority

The project owner determines objectives and approves material changes. AGENTS governs agent behavior, DESIGN governs the approved product baseline, and TASK governs authorized work. Supporting documents elaborate the baseline; any proposed or open detail is not a requirement or an instruction to implement. Resolve conflicts against the latest explicit owner-approved decision, then record the authorized change. Do not begin a new milestone merely because it appears in the roadmap.

## Project locations

- Working directory: `C:\Repos\iron-salvo`
- Read-only reference: `C:\Repos\blackwater-bay-enhanced-v2`
- Public reference: <https://github.com/guardst7/blackwater-bay>

Task 001 uses Canvas 2D. The production rendering engine, artwork style, military era, world structure, first release scope, licensing, and deployment remain open.
