# Iron Salvo — Architecture

Status: design elaboration and proposed implementation boundaries. Canvas 2D is the existing working demonstration renderer; a new engine is not selected or needed by default. The authoritative requirements are in [DESIGN.md](../DESIGN.md). Work requires an assignment in [TASK.md](../TASK.md).

## 1. Architectural intent

Use a continuous 2D world with separate world simulation, camera transformation, rendering and input. Both mobile orientations and camera modes use the same world state. Moving vehicles have independent hull and turret rotation. All world artwork uses a true overhead plan view. The design does not require a 3D engine or discrete directional tank sprites.

## 2. Logical responsibilities (proposed, not mandatory module names)

| Responsibility | Boundary |
|---|---|
| Simulation | Position, hull heading, relative turret angle, movement, collisions and eventual gameplay rules. No screen coordinates. |
| World | Terrain, spatial objects, traversability and environmental state. World generation and size are open. |
| Camera | Follow position, north-up or hull-heading-up transform, viewport and any approved zoom behavior. |
| Renderer | Ground textures, sprites, depth/layers, shadows, particles, HUD composition. Reads simulation state. |
| Input | Desktop and touch gesture interpretation, conversion into simulation commands, camera-aware aiming. |
| Assets | Original artwork loading, metadata, sprite pivots and dimensions. |
| Application shell | Layout, settings and eventual installation/offline/update behavior. |

These are conceptual boundaries, not a requirement to create a large framework. Use simple functions or modules if sufficient. Keep game logic independent of the artwork and viewport so that rendering changes do not change simulation behavior.

## 2a. Incremental migration

Read [WORLD-SIMULATION.md](WORLD-SIMULATION.md) for the source-reviewed baseline and logical world model. The current implementation has a mutable tank in the browser frame loop, authored map data and cached scenery; it does not yet have physical terrain or obstacle interaction. Keep the current map catalog, direct local launch, input/camera code and raster renderer. Move only the necessary gameplay logic behind an authoritative world-step interface and exercise real collisions in the shared engine via the proving ground. Use simple type definitions, stable object IDs, spatial queries and in-session sparse state. No generic framework or heavy physics library unless justified.

Immutable map data and derived visual/raster caches are not authoritative runtime state. Rendering cannot decide collision or destruction. Mutable objects, shadows and terrain changes must either be rendered separately or use explicit dirty-region invalidation including the stitched cached image. Collision, material/support and render geometry derive from shared world-space descriptions rather than from screenshot colors. See [TERRAIN.md](TERRAIN.md), [DESTRUCTION.md](DESTRUCTION.md) and [PROVING-GROUND.md](PROVING-GROUND.md).

## 3. Blackwater Bay reuse assessment

Task 001 inspected and adapted specific Blackwater Bay patterns (see [TASK-001.md](TASK-001.md)). The following is a candidate mapping for further reuse; inspect relevant source read-only if the new assignment requires it rather than repeating the audit:

| Reference capability | Potential adaptation / evidence needed |
|---|---|
| 2D canvas rendering and sprite rotation | Check coordinate transforms, sprite pivots, drawing order, scaling and culling. |
| Ship acceleration, throttle and heading | Reuse only suitable math and state patterns; tank steering, pivot turning and land traction have different requirements. |
| North-up and heading-up camera | Examine camera transforms, input mapping, viewport bounds and rotation behavior. |
| Touch controls and keyboard input | Examine pointer tracking, multi-touch, resize, cancellation and overlay placement. Add turret-specific control. |
| World generation and collision | Assess whether geometry, spatial queries and culling are reusable; islands are not equivalent to roads or terrain. |
| Particle effects and audio | Reuse suitable effect lifecycles and audio patterns, not pirate-specific effects or artwork. |
| Runtime configuration | Review external configuration and validation before introducing another approach. |
| PWA build and updates | Inspect manifest, offline inventory, service worker, release verification and tests when packaging is authorized. |

Record substantive new reuse decisions with source file/function and adaptation. The owner expressly authorizes relevant Blackwater Bay reuse inside Iron Salvo; preserve applicable third-party notices, remove inherited branding, and keep Blackwater Bay strictly read-only. See DESIGN.md.

Iron Salvo's release build and scope-specific offline cache adapt Blackwater Bay's `build-site.cjs`, `assets/pwa/sw.js`, and `.github/workflows/pages.yml`. The install prompt handling follows `assets/pwa/app.js`. Iron Salvo uses its own manifest and icons, packages its modular runtime, and gives the player an explicit restart action for an update during the open battlefield.

## 4. Coordinate and rendering contract

Use a consistent angle convention documented in code. One candidate is zero = north, positive = clockwise, world X right and world Y down. Then a unit heading vector is `(sin(h), -cos(h))` with radians internally, and world turret heading is `wrap(hullHeading + turretRelativeAngle)`. Other conventions are acceptable if consistent and directly tested.

For heading-up, rotate the world presentation by the inverse of hull heading; north-up has no camera rotation. Translation, zoom (if supported) and rotation must have a consistent inverse for pointer aiming and hit detection. The turret must rotate about its actual mount pivot; the camera must not follow turret heading. UI overlays are screen-space.

Suggested layer order: terrain and water; roads and ground decals; structures/vegetation and entities with appropriate occlusion ordering; effects; screen-space HUD. Actual layering is an implementation decision and must be evaluated visually. Collision footprints are separate from visible roofs, canopies and shadows.

## 5. Decisions and dependencies

- Canvas 2D is the working and default incremental foundation; production choice remains open. Do not change it without evidence of need and explicit owner authorization.
- Native image generation succeeded in Task 001; re-establish actual tool access when new artwork is necessary. Final owner aesthetic acceptance remains pending.
- World model and incremental interaction contracts are proposed in WORLD-SIMULATION, TERRAIN and DESTRUCTION. Exact implementation, tuning, cross-session saves and multiplayer remain open.
- No new dependency, backend, asset service, engine or framework should be added simply for completeness. Resolve ordinary implementation issues autonomously within authorized scope.

## 6. Verification

See [TESTING.md](TESTING.md) for direct evidence requirements. No architecture, runtime performance or asset-generation capability is claimed verified by this document.
