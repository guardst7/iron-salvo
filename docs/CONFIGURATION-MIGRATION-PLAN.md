# Configuration inventory and Phase 1 record

**Status:** Phase 1 mapped the existing code to the architecture specified by the owner. Phase 3 has migrated the light tank and the remaining implemented entities listed in TASK.md. It does not authorize a different design, gameplay changes, parameter changes, or a compatibility route for direct `file://` launch.

## Owner-specified layout

Organize JSON files by system and entity. Each applicable entity has two distinct file types: human-editable tuning and less frequently changed technical definitions.

```text
config/
  vehicles/
    light-tank/
      tuning.json
      definition.json
  buildings/
    house/
      tuning.json
      definition.json
  bridges/
    wooden-bridge/
      tuning.json
      definition.json
  terrain/
    mud/
      tuning.json
      definition.json
  weapons/
    <implemented-weapon>/
      tuning.json
      definition.json
```

This follows the example in the owner's prompt. Use the same system/entity organization for other applicable implemented systems. Do not create files for unimplemented systems, empty files, or parameters without an implemented purpose.

| File | Owner-specified role | Examples from the current game |
|---|---|---|
| `tuning.json` | Concise, human-editable tuning values with meaningful effects. | Vehicle mass, horsepower, speed, acceleration, braking, steering, durability, wading depth and traction; structural strength and bridge durability where implemented. |
| `definition.json` | Less frequently changed technical entity data. | Stable IDs, asset references, sprite origins/pivots, collision boundaries, technical capabilities and entity-specific metadata. |

Keep engine algorithms, tolerances, internal coefficients and derived values in engine code. Keep changing position, heading, damage, fire, fuel, bridge condition and exploration memory in runtime state. Keep player preferences separate from entity definitions. Each value has one authoritative source. Preserve existing values and units during migration.

## Existing sources and consumers

Runtime JavaScript currently lives in `js/`; the paths in the historical Phase 1 inventory below describe the source locations when that inventory was written.

| System | Current source | Current role and classification |
|---|---|---|
| Shared tuning and tank geometry | `config.js` (`tuning`) | Vehicle rates, terrain multipliers, mud traction, camera/input values, sprite geometry, collision footprint and water thresholds are mixed together. Rates and thresholds may map to tuning; sprite origins and collision geometry map to definitions. |
| Vehicle entities | `vehicle-fleet.js` (`profiles`) | Vehicle IDs/labels, mass, horsepower, durability, ignition, movement rates, wading, traction class and role flags are colocated. Split applicable human tuning from technical definitions during migration; runtime condition stays in the fleet. |
| Map and placements | `maps/river-farms.js`, `maps/catalog.js`, `battlefield.js` | Map IDs, extents, paths, terrain surfaces and placed entities. This is map content; the same vehicle definition can be referenced by placements. |
| Buildings and object geometry | `map-objects.js`, `solid-contact.js`, `object-damage.js`, map descriptors | Type IDs, collision footprints, structural/damage profiles, artwork references and collision algorithms are distributed across files. Footprints/IDs/assets are definitions; existing strength/resistance values are tuning; collision algorithms remain engine code. |
| Bridges | `bridge-damage.js`, map descriptors, water/terrain modules | Material profiles, integrity, effect assets and deck geometry are distributed. Material durability/implemented responses are tuning; IDs/assets/deck geometry are definitions; live integrity/fire is runtime state. |
| Terrain and water | `config.js`, `terrain-handling.js`, `river-traversal.js`, `maps/river-farms.js` | Traction and depth thresholds mix with sampling logic and map geometry. Existing material response/depth values are tuning; material/type IDs and technical geometry are definitions; sampling remains engine code. |
| Combat and weapons | `game.js` and current simulation modules | Current shooting is a demonstration mechanic; there is no separate weapon configuration system. Do not create weapon config until applicable implemented weapon parameters exist. No AI configuration currently exists. |
| Player preferences | `exploration.js`, `localStorage` | Fog of War and Require Exploration settings are player preferences, not entity tuning. |
| Runtime state | `vehicle-fleet.js`, `object-damage.js`, `bridge-damage.js`, `exploration.js`, `game.js` | Positions, condition, damage, fire, sinking, exploration and other changing session data are not static configuration. |

The game currently loads classic scripts from `index.html`; `config.js` is available synchronously before dependent modules. There are no external JSON gameplay configuration files yet. `build-site.cjs` builds a hashed offline inventory from the HTML, its scripts, CSS, PNG assets and manifest; `assets/pwa/sw.js` verifies those files. The Pages workflow uses Node.js 22.

## Loading, deployment and constraints from the prompt

Load required JSON using project-relative paths, validate it before dependent gameplay systems initialize, retain it in memory, and report meaningful errors. Do not silently fallback for missing required configuration. Include the same JSON in the versioned Pages and offline PWA inventory. Phase 0's development server can serve JSON under `config/`; it does not load JSON into the game.

README currently supports opening `index.html` directly, while browsers may restrict HTTP `fetch()` from `file://`. The prompt requires identifying this compatibility issue and obtaining owner approval before changing the direct-launch workflow. Phase 1 selects no workaround and makes no change to that support.

Preserve units, parameter values and behavior. Existing values include world-units-per-second rates, ratios, pounds, horsepower, seconds, dimensions and normalized pivots. Do not infer historical values, add speculative parameters, or move algorithm constants or runtime state into configuration. Map coordinates and placements remain map-owned content during the inventory.

## Verification baseline for later migration

Before a pilot, retain the current startup and behavior baseline. Relevant existing browser checks cover vehicle movement/terrain/water, roster switching, collisions and damage, towing/service, building and bridge damage, desktop controls, both camera modes and emulated portrait/landscape. For a migrated entity, compare actual behavior to the existing values and measurements. For deployment/offline changes, build the Pages package and check service-worker syntax and PWA behavior. Physical-device behavior is not covered by browser emulation.

## Phase boundary

Phase 1 completed as an inventory against the owner's design. The owner subsequently authorized Phase 2 infrastructure. No gameplay parameters or direct-file launch behavior were changed.

## Phase 2 — shared loading and offline packaging

**Owner authorization:** Implement shared loading and validation, Pages/PWA JSON packaging, and focused tests. Do not migrate gameplay parameters or change gameplay behavior in this phase. Preserve direct `file://` launch; do not select a compatibility workaround.

**Implementation:** `configuration-loader.js` provides project-relative JSON loading, required caller validation, in-memory request caching, and explicit request/HTTP/parse/validation errors with no fallback. It is loaded passively by `index.html`; no game consumer requests JSON because production entity files do not exist yet. `build-site.cjs` adds JSON under `config/` to the versioned release inventory so the service worker includes it offline.

**Verification:** `node --test tools/configuration-loader.test.mjs` passed all four focused tests for valid loading/cache reuse, validation errors, HTTP/parse failures, and path/validator restrictions. `node tools/configuration-pwa-check.mjs` passed in Chromium: a temporary JSON fixture was included in the install cache and fetched after network access was disabled. The fixture was removed. Evidence: [browser results](../evidence/configuration-infrastructure/browser-results.json). Existing gameplay values remain in their current sources.

**Outcome: SUCCESS for Phase 2 infrastructure.** The approved layout is not populated by this phase; migrate an implemented entity only in the separately authorized Phase 3 pilot. Direct `file://` compatibility is preserved by not issuing configuration requests until a consumer exists. No deployment or push was performed.

## Phase 3 — light-tank configuration pilot

**Owner authorization:** The owner authorized Phase 3 and clarified that Phase 0's local HTTP server is the intended way to run JSON-configured gameplay. Use the light tank, matching the owner's explicit path example. Do not add a generated or duplicate config source.

**Migration:** `config/vehicles/light-tank/tuning.json` contains mass (lb), horsepower, integrity, ignition chance, movement rates and wading depth. `definition.json` contains the stable ID, display label, tracked movement class and armed capability. The original `vehicleProfiles['light-tank']` values were removed after loading through `configuration-loader.js`; all values match the pre-migration profile. Placement-specific sprite dimensions, collision footprints, mutable position and vehicle condition remain in their existing map/runtime owners.

**Verification:** `node --test tools/configuration-loader.test.mjs tools/light-tank-configuration.test.mjs` passed six tests. `node tools/verify-browser.mjs --light-tank-config-test` loaded the profile via HTTP, boarded and drove the Field Repair Post light tank, observed its movement, and drove it through the south meadow ford in wading state; no runtime errors were reported. `node tools/configuration-pwa-check.mjs --light-tank` confirmed both real JSON files were cached in the built release and fetched while the origin was offline. [Gameplay results](../evidence/configuration/light-tank/browser-results.json) · [Offline results](../evidence/configuration/light-tank-pwa/browser-results.json) · [Loaded vehicle](../evidence/configuration/light-tank/light-tank-config-loaded.png)

**Outcome: SUCCESS for this pilot.** No other entity/system has been migrated, and no push or deployment was performed.

## Phase 3 expansion — remaining implemented entities

**Owner authorization:** Continue Phase 3 after the light-tank pilot. Migrate the remaining implemented, data-driven entities in the owner's per-system/per-entity JSON layout, with separate `tuning.json` and `definition.json` when applicable. Do not add configurations for unimplemented systems or create empty files.

**Migration:** Added 99 production JSON files:

| System | Files and migrated entities |
|---|---|
| Vehicles | 13 tuning/definition pairs, including the medium and light tanks, military and civilian vehicles, and tractors. |
| Buildings | 19 type definitions and 16 damage-profile pairs. Map-specific barn damage profiles remain on their map placements. |
| Bridges | 3 material tuning/definition pairs. |
| Terrain | 4 movement/depth tuning/definition pairs. |
| Objects | 2 pushable-object tuning/definition pairs and 16 additional placed-object definitions. |
| Weapons | 1 tank-cannon tuning/definition pair. |

The loader validates and resolves the required files before battlefield and vehicle initialization. Static entity values were removed from their prior authoritative profile tables. Map placements and coordinates, session state, engine algorithms, camera/input preferences and other unrelated settings remain in their existing owners. JSON-configured gameplay is served through the Phase 0 localhost server; there is no generated duplicate configuration path.

**Verification:** `node --test tools/configuration-loader.test.mjs tools/entity-configuration.test.mjs` passed all five tests. `node tools/verify-browser.mjs --light-tank-config-test` verified the light tank's movement and ford crossing. `node tools/verify-browser.mjs --entity-config-smoke` exercised loaded vehicle, building, bridge, terrain, pushable-object and cannon runtime behavior. `node tools/configuration-pwa-check.mjs --all-entities` confirmed all 99 production files in the install cache and successfully fetched them while offline; the offline launch and release update also passed. Evidence: [gameplay smoke](../evidence/configuration/phase3-gameplay/browser-results.json), [light tank](../evidence/configuration/light-tank/browser-results.json), [PWA cache](../evidence/configuration/phase3-pwa/browser-results.json).

**Outcome: SUCCESS for the authorized expansion.** Five focused Node tests and the light-tank, all-entity, vehicle, building, terrain, bridge and tractor browser checks passed. The tests now use the current Field Repair Post startup screenshot, keep all reloads on the local HTTP origin, use configured hull geometry, provide configured projectile values for synthetic test shots, and check the tractor's actual vehicle-damage burst. The offline check confirmed all 99 production JSON files were cached and fetched while offline, and verified offline launch and release update. Evidence and reproducible commands are recorded in TASK.md. No deployment, commit or push was performed.
