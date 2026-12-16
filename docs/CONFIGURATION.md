# Iron Salvo — Gameplay Configuration

Status: proposed configuration approach building on the existing provisional demonstration tuning in `config.js`. No new numerical gameplay defaults are approved by this document.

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
