# Iron Salvo — World simulation design

Status: proposed engineering specification implementing the owner-directed world-first vision in [DESIGN.md](../DESIGN.md). The first approved assignment may adopt the relevant subset; this document does not authorize every future mechanic. See [ROADMAP.md](ROADMAP.md) and [TASK.md](../TASK.md).

## 1. What the foundation must enable

A living, physically responsive 2D battlefield: tanks encounter terrain and meaningful obstacles, change their surroundings, and can later share those same mechanics with friendly and hostile actors. A rendered scene is not a simulated world. Establish rule correctness in an enemy-free environment first. Do not make a full engine or generalized simulation framework an end in itself.

Preserve the existing top-down Canvas 2D renderer, art, map catalog, camera modes, input conventions and direct local launch while evolving gameplay. Production engine selection remains open, but the working renderer is the default for these phases. A replacement needs demonstrated necessity and owner authorization.

## 2. Current source baseline (read-only review, 2026-12-15)

Reviewed GitHub main commit `be8be067f56b71c16fad842a874071caa33371a4`. Local working files may differ; reconcile with the actual checkout before implementation. This is a source review, not a fresh runtime test.

| File / responsibility | Observed implementation | Incremental change recommended |
|---|---|---|
| `js/game.js` | Input, tank update, camera, rendering and demonstration shots live together. Movement changes heading/speed and clamps center coordinates to map bounds; no object collision. Shot tracers age and expire; they do not hit objects. | Separate a testable world-step boundary from browser input/render orchestration. Retain current movement/aim behavior where compatible. Route future projectile hits through the same world rules as contact damage. |
| `maps/catalog.js`, `maps/river-farms.js` | Map ID, signed bounds, spawn, road and river paths, bridges, tuple-based authored objects, seeded scenery. River Farms spans 13,000 × 10,000 units. | Extend/adapt descriptors without discarding existing maps. Keep one source of truth for surface and placed-object geometry. Add stable IDs only for objects needing state. |
| `js/battlefield.js` | `composeBattlefield` constructs props from assets and placements, uses Canvas Path2D and placement/clearance checks, builds a static spatial index. Small props, decks and shadows are baked into ground chunks. | Expose geometry and object placement through a simple adapter; create authoritative runtime objects separately from presentation. Keep static flora decorative where appropriate. |
| `js/terrain-chunks.js` | 384-unit chunks with gutters, preload ring, eviction; stitched surface rebuilt when visible range signature changes. `indexTerrainItems` indexes static item extents. | Retain visual cache; never use its presence as a gameplay condition. Mutable object visuals must be dynamic or have explicit revision/invalidation, including stitched surface and adjacent gutters. Reuse spatial query patterns, not stale static indexes for changing footprints. |
| `js/config.js` | Provisional forward/reverse speed, acceleration, braking, turn/aim, hull/turret artwork dimensions, pivots, input and camera values. | Keep compatible tuning for baseline; separate gameplay footprints and material properties from sprite sizes. Add only values needed. |
| `index.html`, `tools/verify-browser.mjs` | Classic scripts permit direct file launch; CDP-driven tests and opt-in read-only verification snapshots. | Keep the launch path. Extend tests with a registered proving ground and repeatable state assertions; preserve previous test history. |

Do not infer that existing road clearance checks are collision detection, drawn water is meaningful depth, a tracer is a projectile, or a terrain raster is a material database. Actual prior results are in [TASK.md](../TASK.md).

## 3. Data and responsibility boundaries

Separate these logical concerns; file/class/module names are examples only.

- **Map definition (immutable):** stable map ID, revision if necessary, bounds, spawn poses, paths/polygons or equivalent geometry, placed objects and seeded generation rules. Roads, bridge support shapes, water depth/ford areas, crop areas and obstacles must be described in world coordinates. Existing compatible maps can be adapted incrementally.
- **Object type definition (shared):** type ID, art/variant keys and anchors, physical footprint and response profile, material, damage capabilities and state-dependent behavior where required. Decorative-only types need no damage state or colliders. Store references to assets, not image objects, in the simulation.
- **Runtime world (authoritative):** map ID, simulation time, vehicle state, stable instance IDs, object poses and changed state, terrain deltas, projectiles/active effects when introduced. The pristine authored map is not mutated. A runtime instance references its type definition; only meaningful mutable state is stored.
- **Derived queries and indexes:** broad-phase spatial structure, resolved material/support, overlap/contact/impact tests; results depend on geometry and world state, not zoom, camera, color or loaded pixels. Update/invalidate indexes when footprints move or change. Use a deterministic resolution order.
- **Input:** convert keyboard/touch to drive, steer, aim and fire commands. Use the actual camera transform to convert screen-space aim into world direction before handing commands to the simulation. Preserve relative turret behavior. Never let camera or layout change collision rules.
- **Presentation:** read the authoritative state, interpolate if useful, display current object variant, world-space decals, shadows, fire/smoke and HUD. Rendering must never cause or decide damage, sinking or collision.
- **Diagnostic/test access:** read-only snapshots by default; narrowly scoped commands for test/reset/spawn only in the explicitly selected proving ground or verification harness. No separate physics implementation for tests.

The proposed design uses simple functions and local data structures, not a required entity-component system, game-engine migration, server or full rigid-body physics engine.

## 4. Coordinate, temporal and identity contract

Keep existing world X east/right, Y south/down, heading zero north and increasing clockwise, radians, signed coordinates; turret heading = wrapped hull + relative turret. Use world units and simulation seconds. Document widths, speed, acceleration and rates with units. Do not label existing units as metres without calibrating visual scale. Use hull-local shapes transformed into world space; never screen-aligned collision boxes for rotating tanks.

Use one authoritative simulation step. Propose a fixed or bounded timestep with an accumulator and bounded catch-up: pick the simplest method that directly passes frame-cadence, swept contact and input tests. Use substeps or swept tests sized to the maximum displacement **and angular sweep** of the relevant footprint/projectile. Do not process enormous elapsed time after tab suspension. Reset input appropriately on blur. Document pause/resume semantics; world effects advance in simulation time, not browser clock by accident. Rendering and camera may interpolate separately. Verify equivalent scripted inputs at different render schedules within declared tolerances. Do not promise network determinism.

Every mutable placed object has a stable identity, unique within map. Prefer explicit authored IDs and a deterministic ID derived from seed + stable region/generator identity + local candidate key for generated objects; never depend on the order of render indexing, culling, accepted placement list or chunk creation. Preserve IDs across cache eviction, resize and camera rotation. Map validation catches duplicates, bad geometry, invalid type references, blocked spawn, and invalid bridge/ford definitions for migrated content.

## 5. Simulation order (illustrative contract)

1. Apply commands for the step; query current terrain/support around the hull/contact tracks.
2. Propose vehicle pose; broad-phase gather candidates over the swept shape. Resolve static contact, movement/rotation constraints, traversable and destructible contact types. Re-evaluate after state changes if relevant.
3. Commit actual accepted pose, speed and heading; compute final support/tracks/water state. Emit contact effects based on real contact, not input intent or overlap every frame.
4. As phases introduce them, apply projectile sweeps, impact/damage transitions, fire/timed transitions and update spatial indexes. The same rules apply whether an actor is player-controlled, scripted or eventually AI.
5. Write terrain changes along actual track sweeps, using final accepted path (not across an obstruction). Keep state updates atomic enough that render and the next test both see consistent collision and appearance. Expose observation events and snapshots.

Exact ordering may be refined within scope. Invariants: no camera-dependent outcomes; no repeated damage from a stationary penetrative overlap unless an explicit sustained-load rule says so; no rendering-culling-dependent gameplay; no collider and visual state disagreement across frames beyond a documented transition.

## 6. World geometry, caches and mutation

Use a single world-space definition of road centerlines/widths, water, bridge/ford footprints, crop polygons, and placed objects. Renderer and terrain/collision query can derive different representations from it (e.g. sampled curves, polygons, spatial masks). If Canvas Path2D is part of a transitional adapter, keep it behind a query boundary; no pixel reads from the final painted image or screenshot colors to decide gameplay. Keep query geometry aligned with visible edges; test landmarks, crossings, seams and signed coordinates.

The preferred first implementation keeps immutable ground and truly static decorative features in the current raster cache, moves mutable objects and their shadows to state-driven rendering when needed, and stores dynamic terrain overlays/deltas separately. If performance evidence favors baking mutable items, implement dirty-region/version invalidation of all intersected chunks, gutters, shadows and assembled view even when the range signature is unchanged. Choose one supported method per family; do not add both mechanisms speculatively.

Visual chunks are disposable. The runtime state and collision/material data must not reset when they evict. A simple sparse table keyed by map and stable object/terrain IDs is adequate initially. Keep persistent-in-session destruction, crop flattening, track scars and bridge support changes even if out of view; restore the right appearance on return. No requirement to save across app restarts yet. Future saved-game design needs map revisions and state migration, but no database, serialization framework or multiplayer protocol now.

Limit work to nearby interactions plus genuinely active timed objects; never run every distant tree, blade of grass or particle at every tick. An off-screen fire introduced later must follow a clear time policy independent of rendering: e.g. compact state with scheduled/end times, resolved on access or by a bounded active list. Effects can be culled; physical consequences cannot silently reset or change because a viewport is smaller. No ambient fire-spread simulation in the initial foundation.

## 7. Performance and compatibility guardrails

- Keep map streaming/preloading and direct file launch functional; new modules may use classic scripts, pure functions and a test adapter. Do not introduce a build/server just to organize files.
- Spatially bound collisions, projectile queries, mutable object rendering and terrain updates. Profile before optimizing.
- Keep decorative detail visually rich without turning it all into colliders or individual plants.
- Establish baseline and compare the same camera, route, viewport and environment after each phase. Record frame-time distribution, cache/mutation counts, query candidate counts and memory estimates where useful. Report the measurement method and actual environment. Physical phone claims remain unverified without device evidence.
- No arbitrary global compute, token or agent-count limits. Do not generate large asset batches or populate the entire battlefield before validating the mechanic on a small representative slice.

See [TERRAIN.md](TERRAIN.md), [DESTRUCTION.md](DESTRUCTION.md), [PROVING-GROUND.md](PROVING-GROUND.md) and [TESTING.md](TESTING.md).
