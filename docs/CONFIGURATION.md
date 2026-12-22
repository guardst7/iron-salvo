# Iron Salvo — Gameplay Configuration

Status: owner-specified architecture is recorded below. Phase 2 provides shared JSON loading/validation and Pages/PWA packaging. Phase 3 has migrated the light tank and remaining implemented, data-driven entities; see the migration inventory below.

## Owner-specified file organization

Use JSON grouped by system and entity, such as `config/vehicles/light-tank/`, `config/buildings/house/`, `config/bridges/wooden-bridge/`, `config/terrain/mud/`, and implemented weapons. Each applicable entity has two separate file types:

- `tuning.json`: concise values humans commonly adjust, with meaningful implemented effects.
- `definition.json`: less frequently changed technical entity data, such as IDs, asset references, sprite origins/pivots, collision boundaries and technical capabilities.

Keep engine algorithms and runtime state outside these static files. Use one authoritative source per parameter, preserve existing units and values during migration, and document meanings and constraints. Do not create empty files, speculative parameters, or configuration for unimplemented systems. These requirements come from the owner's prompt; they are not new defaults or agent proposals.

Entity JSON uses `fetch()`. The owner approved the Phase 0 local HTTP server as the launch workflow for JSON-configured gameplay; direct `file://` launch is not supported. No generated or duplicate configuration source is used.

## Phase 2 infrastructure

Runtime JavaScript is organized under `js/`; `js/configuration-loader.js` exposes `createConfigurationLoader().load(path, { label, validate })`. It accepts project-relative `.json` paths within the application directory, parses each requested file once, requires a caller-supplied validator, and returns clear request, HTTP, parse, and validation errors. It does not supply fallback values. `js/entity-configuration.js` loads and validates all required entity files before gameplay initialization.

`build-site.cjs` includes JSON files placed under `config/` in the release inventory and hash. The existing service worker therefore caches them with the rest of the release. `node tools/configuration-pwa-check.mjs` verifies this end to end using a temporary JSON fixture, including retrieval while the server is offline. The fixture is removed afterward. See [verification evidence](../evidence/configuration-infrastructure/browser-results.json).

## Phase 3 production inventory

Global gameplay tuning lives in `config/gameplay/tuning.json`. Its `fuelConsumptionMultiplier` is required, finite and positive. Each of the 14 motorized vehicle tuning files likewise requires its own finite positive `fuelConsumptionMultiplier`. The engine fuel calculation multiplies its existing distance/terrain-MPG result by the global and active vehicle values; no fallback or MPG mutation is used. The build includes configuration JSON in the versioned offline inventory.

The production configuration currently contains 109 non-empty JSON files:

- `config/vehicles/`: 14 pairs covering the medium and light tanks, military and civilian vehicles, and tractors.
- `config/gameplay/tuning.json`: required global fuel consumption multiplier.
- `config/buildings/`: 19 building/tent type definitions and 16 damage-profile pairs. Placement-specific barn damage remains on map entries.
- `config/bridges/`: 3 material pairs.
- `config/terrain/`: 4 movement and water-depth pairs.
- `config/objects/`: 2 pushable-object pairs and 16 other placed-object definitions.
- `config/weapons/tank-cannon/`: the implemented cannon pair.

The migration preserves the existing values and behavior. Vehicle geometry and building footprints are technical definitions; vehicle movement, durability, terrain response, bridge/material damage, building damage, cannon motion and pushable-object response are tuning where those values are implemented. Map placements, mutable runtime state, engine algorithms and player preferences remain outside these files.

Run JSON-configured gameplay through the Phase 0 HTTP server so `fetch()` can read the files. The PWA build includes all 99 production files in its versioned offline inventory.

Focused tests: `node --test tools/configuration-loader.test.mjs tools/entity-configuration.test.mjs`. Direct runtime check: `node tools/verify-browser.mjs --entity-config-smoke`. Full offline package check: `node tools/configuration-pwa-check.mjs --all-entities`. The Phase 3 migration and verification limits are recorded in [the migration plan](CONFIGURATION-MIGRATION-PLAN.md#phase-3-expansion--remaining-implemented-entities) and [TASK.md](../TASK.md).

## Phase 3 pilot — light tank

The first production pair is `config/vehicles/light-tank/tuning.json` and `config/vehicles/light-tank/definition.json`. Tuning contains the existing mass, horsepower, integrity, ignition chance, movement rates and wading depth. Definition contains the existing ID, display label, tracked movement class and armed capability. Map placement dimensions and footprints remain map-owned because individual placements are authored with different sizes; runtime position, condition and damage remain runtime state.

`js/game.js` loads and validates both files before assembling the battlefield and vehicle fleet. A missing or invalid file reports a visible startup error; there is no fallback to the former profile. The local game must be launched through the Phase 0 HTTP server so `fetch()` can read these files. The Phase 3 browser check verified the light tank can be selected, driven, and can cross the south meadow ford in its configured wading state. The built PWA includes both files in its install cache and serves them offline. See [gameplay results](../evidence/configuration/light-tank/browser-results.json), [offline results](../evidence/configuration/light-tank-pwa/browser-results.json), and [migration inventory](CONFIGURATION-MIGRATION-PLAN.md).

Blackwater Bay's external configuration patterns are a reference to inspect when implementation is authorized. The goal is to keep meaningful gameplay tuning separate from hard-coded presentation details where justified, not to introduce an elaborate configuration framework.

## Candidate configuration groups

| Group | Potential settings |
|---|---|
| Runtime | Simulation timing, render scaling and world bounds, if needed. |
| Vehicle | Hull/turret dimensions, acceleration, turn speed, forward/reverse limits and traction. |
| Terrain | Material-relative movement/traction, depth/support/wading thresholds, track and crop mutation properties. |
| Objects | Type definitions, collision/response profiles, supported damage states and contact/impact thresholds; only configured for relevant object types. |
| World session | Simulation timing, stable map/object IDs, reset and mutation semantics; no cross-session save system in scope by default. |
| Combat | Reload, ammunition, projectile motion, damage and effects. |
| World | Generation parameters, distribution and seeds if procedural generation is selected. |
| Camera | Mode, follow smoothing, viewport behavior and any approved zoom. |
| Input | Joystick dead zones, gesture thresholds, bindings and any approved preferences. |
| Presentation | Asset identifiers, layer rules, visual effects and performance settings if needed. |
| Application | Release metadata and offline cache inventory, managed separately from gameplay tuning where useful. |

Use a consistent unit convention (world units, seconds, radians; existing north-zero clockwise headings) and document it. Do not assume world units are metres. Distinguish visual sprite geometry, physical footprint, type-level material/interaction values and runtime object state. Validate only the schema needed for current scope. Tuning must not alter a previously accepted behavior without documenting why and measuring the change. Validate configuration values and use sensible defaults only after the corresponding mechanic is authorized. Keep player settings distinct from game rules; a saved camera preference must not change simulation mechanics. Persistence mechanism and versioning approach are implementation choices to establish when relevant.

## Change management

Record approved mechanic changes in the authoritative design and task records. Ordinary tuning within delegated scope may be performed independently; material rule changes require approval. Do not silently lower graphical quality, simplify mechanics or modify test thresholds to make a build pass. Do not invent arbitrary token, swarm or global Codex configuration limits here.

## Ammunition logistics

The 2026-12-22 owner-authorized assignment adds `config/ammunition/<type>/definition.json` for compatibility and labels, and `tuning.json` for maximum vehicle load, supply-truck stock, transfer reach/rate, and depot replenishment rate. Weapon definitions identify an ammunition type and whole rounds consumed per shot. Vehicle definitions hold independent ammunition capacities or supply-stock capacities. Current configured ammunition is `tank-shell`, compatible with `tank-cannon`. Runtime inventory is owned by each vehicle instance and is not stored in static JSON. `js/ammunition-logistics.js` centralizes initialization, whole-round consumption, conserving transfer, and depot stock refill. All these JSON files are part of the existing offline configuration inventory.

The Army ammunition truck has its own definition and tuning under `config/vehicles/ammunition-truck/`. It starts with 120 tank shells. The maintenance truck has its original service configuration. Drive an armed vehicle or the ammunition truck into the marked Armory Depot bay at the Field Repair Post, stop, and use **Resupply ammunition** beside the ammunition count. For field transfer, use that action from the ammunition truck while parked within the configured clearance of a compatible vehicle that needs rounds. The nearest eligible receiver stays selected for the session. Rounds move at the configured rate while the vehicles meet the transfer conditions. Tap the button again or press Escape to cancel. Movement, loss of eligibility or leaving range interrupts the transfer, and any whole rounds already moved stay with the receiver.
