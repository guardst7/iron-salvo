# Iron Salvo — Current Task Record

## River Farms object-by-object rollout

**Status:** In progress. The owner authorized the rollout across the remaining buildings, tractors, and farm carts. Complete and verify one object type at a time. Reuse matching art where possible and update HANDOFF after each verified checkpoint.

## Localized barn contact damage

**Outcome:** SUCCESS for contact localization. The starting barn has eight separately drawn impact locations. Hull contact selects a face or corner, and marks on a face follow the actual contact point. Earlier marks accumulate. The intact map view still matches the accepted baseline.

- **Verified in desktop Brave.** Normal keyboard input struck all four faces and four corners. Every recorded point matched the target face or corner to within 0.02 world units, and all eight marks accumulated on the same barn. Reviewed gameplay-scale screenshots for the contact sides and accumulated corners. Zero page errors. [Screenshots and measurements](evidence/barn-impact-locations/contacts/)
- **Progression verified.** The earlier bump, shell, animated fire, breach and ruin scenario passed again. [Progression run](evidence/barn-impact-locations/progression/)
- The drawing change uses generated roof patches with blended seams from two original ImageGen atlases. Contact position comes from the shared hull and fixture geometry in `solid-contact.js`. Reproduce the browser checks in Brave with `node tools/verify-browser.mjs --barn-impact-locations` and `node tools/verify-browser.mjs --barn-impact-regression`. Rebuild the art with `./tools/prepare-barn-locations.ps1`. [Art sources and prompt](art-source/BARN-IMPACT-LOCATIONS-PROMPTS.md)

## Starting red tractor interaction

**Outcome:** PARTIAL pending the owner's visual review. The starting tractor's shove, rollover, and explosion passed in desktop Brave. [Design and verification plan](docs/TRACTOR-INTERACTION.md)

- **Shove and pinning verified.** Normal driving pushed the upright tractor about 12 world units toward the barn, where it stopped without overlapping the wall or tank. A harder angled hit displaced and rotated the tractor. With controlled random draws, one hard hit left it upright and a second overturned it. [Measurements](evidence/tractor-interaction/browser-results.json) · [Tipped tractor](evidence/tractor-interaction/tipped.png)
- **Shot and wreck verified.** A real shot through the old position missed the moved tractor. A shot at the new position triggered one animated explosion and left the wreck and its collision footprint there. A later shot did not detonate it again. [Explosion](evidence/tractor-interaction/explosion.png) · [Wreck](evidence/tractor-interaction/wreck.png)
- **Regression verified.** The intact spawn PNG matched the accepted Brave baseline byte for byte. The barn damage, animated fire, and breach checks passed again. Both browser runs reported zero page errors. [Barn regression](evidence/tractor-interaction/barn-regression/)
- Current runtime scope is one tractor. The new interaction in `tractor-interaction.js` uses the existing world contact query and a moving fixture. Drawing uses a dynamic shadow after the tractor first moves or changes condition. ImageGen source and prompt are retained, and `./tools/prepare-tractor-art.ps1` rebuilds the two new sprites. [Art source and prompt](art-source/TRACTOR-DAMAGE-PROMPT.md)
- Set `IRON_SALVO_CHROME` to the Brave executable and run `node tools/verify-browser.mjs --tractor-interaction` and `node tools/verify-browser.mjs --tractor-barn-regression`. Other map tractors stay decorative. Physical-device play and final visual approval remain pending.

## Starting barn damage and destruction

**Outcome:** PARTIAL pending the owner's visual review. The progressive damage, animated fire, and collision checks passed. The playable slice is the existing starting barn only.

The owner confirmed in a follow-up playtest that the barn damage works.

- **Visual baseline verified.** The intact River Farms spawn view matched the accepted Brave baseline byte for byte. Generated damage and effect sprites were inspected in game at the same desktop scale. The roof marks are authored zones for this barn. Flame and smoke are animated independently of the roof art. [Artwork source and prompts](art-source/BARN-DAMAGE-PROMPTS.md) · [Rendered captures](evidence/barn-damage/)
- **Progression and animation verified.** With focused setup poses in desktop Brave, normal keyboard and mouse input produced integrity values of 100 intact, 93 after a bump, 69 after a shell, 41 after the animated fire burned out, 7 after a hard ram, and 0 after a second shell. Holding throttle against the first contact did not repeat damage. The harness exercised both ignition outcomes with controlled randomness, compared two rendered fire frames, and verified that fire damage advanced before burnout. [Measurements](evidence/barn-damage/browser-results.json)
- **Passage and remaining structure verified.** Real input moved the tank 160 world units through the breach. A stationary pivot stopped against the remaining east wall. The final shot removed that footprint as the barn became rubble. The run recorded zero page errors. [Breach](evidence/barn-damage/breach.png) · [After crossing](evidence/barn-damage/through-breach.png) · [Ruin](evidence/barn-damage/ruin.png)
- Runtime changes affect the damage profile, contact and shot queries, state-driven art, and localized terrain-shadow refresh. Rebuild art with `./tools/prepare-barn-art.ps1`. Set `IRON_SALVO_CHROME` to the Brave executable and run `node tools/verify-browser.mjs --barn-damage`. Damage stages for other objects and broader device verification remain open.

## Solid contact for all River Farms buildings

**Outcome:** SUCCESS. The owner authorized solid contact for every River Farms building. The map opts all 55 buildings across 15 types into the existing solver. The starting barn retains its tested footprint and the red tractor retains its explicit instance footprint.

- **Coverage verified.** The browser compared the identities of all placed buildings with the indexed fixtures. Every building had a positive-size footprint. The chapel, workshop, and other irregular buildings use overlapping rectangles where needed to expose open corners.
- **Contact verified in desktop Brave.** Keyboard input drove into and retreated from the starting barn and tractor, west farmhouse, north village chapel, and woodland workshop. The tank entered the chapel's open corner before stopping against the wing and then reversed clear. The barn corner pivot and passage through nearby decorative hay bales still passed. [Chapel contact](evidence/building-contact/verified/north-village-chapel.png) · [Measurements](evidence/building-contact/verified/browser-results.json)
- **Visual parity verified.** All 13,259 drawing records matched. The spawn, north village, and woodland outpost screenshots were byte-identical to the pre-change Brave captures. Zero page errors. The open-ground driving smoke check reversed from the woodland pose because driving forward on the old route now reaches the solid cabin. [Baseline](evidence/building-contact/baseline/) · [Verified evidence](evidence/building-contact/verified/)
- Footprints approximate building walls using sprite-relative rectangles. The map-wide check measures coverage, and the driving routes verify representative contacts. Changes are in `map-objects.js`, `maps/river-farms.js`, `solid-contact.js`, `game.js`, and the browser harness. Set `IRON_SALVO_CHROME` to the Brave executable, then run `node tools/verify-browser.mjs --building-contact --map-visual`. Damage remains a future assignment.

## River Farms solid contact

**Outcome:** SUCCESS for the two-fixture contact assignment. The owner accepted the visual comparison and authorized solid contact on the existing map. The barn and red tractor at the starting farm are the two opted-in fixtures.

- **Contact and retreat verified.** In Windows headless Chromium, keyboard input drove into the barn head-on and in reverse, and into the rotated tractor at an angle. The tank stayed stopped under held throttle and moved 30.9–35.5 world units away under opposite input. Measured gaps at the stop were under 0.001 world units with no overlap. Fixed poses set up each approach. Normal input drove the tank from there.
- **Corner and scenery checks verified.** A stationary pivot by the barn corner stopped without overlap or translation. The tank drove through nearby decorative hay bales. The spawn PNG matched the accepted baseline byte for byte. Chromium recorded zero page errors. [Barn contact](evidence/solid-contact/barn-south.png) · [Tractor contact](evidence/solid-contact/tractor-oblique.png) · [Measurements](evidence/solid-contact/browser-results.json)
- The solver queries nearby fixtures and samples translation and corner travel at intervals of at most half a world unit before refining the first blocking interval. Rectangular footprints approximate the intact silhouettes. Verification covers the two fixtures and desktop input.
- Runtime changes are in `maps/river-farms.js`, `battlefield.js`, `config.js`, `solid-contact.js`, `game.js`, and `index.html`. Reproduce with `node tools/verify-browser.mjs --solid-contact`. Damage remains a future assignment.

## Shared map objects and River Farms visual parity

**Outcome:** SUCCESS for the visual-parity assignment. Implementation is paused for owner review. Overall artwork approval remains with the owner.

- Shared type definitions now drive the existing placement and drawing path. Authored and seeded objects use that path. Legacy placements get map-local IDs derived from type and position, with a suffix for coincident placements. Moving a legacy placement changes its ID. Explicit IDs for future interactive objects remain a later design step. Changed runtime files are `map-objects.js`, `battlefield.js`, `game.js`, and `index.html`.
- **Visual parity verified.** The River Farms spawn, north village, and woodland outpost PNGs are byte-identical to their matched pre-change captures. All 13,259 object entries matched in placement order, type, position, dimensions, angle, and anchor. The new run found a unique ID for every entry. Captures use Windows headless Chromium 160 at 1280 × 800, with north-up and hull-heading-up views. The distant captures use fixed survey poses. [Baseline](evidence/map-visual/baseline/) · [Verified captures and measurements](evidence/map-visual/verified/)
- **Local launch and driving verified.** The harness opened `index.html?verify` directly from disk. Real keyboard input moved the tank 114.2 world units. Chromium reported zero page errors. Reproduce the comparison with `node tools/verify-browser.mjs --map-visual`. The pre-change run used the same command with `--baseline`.
- The verification covers matched desktop views and a short driving check. Collision, damage, and the full mobile regression suite were outside this assignment. [Map object design and phased plan](docs/MAP-OBJECTS.md)

## Phase 1 — World foundation, static contact and proving ground

**Status:** STOPPED at the owner's direction. **Outcome:** PARTIAL. The owner initially assigned Phase 1 via CODEX-PROMPT (1).md and stopped it during baseline verification. The former assignment and acceptance criteria below are retained for history. Resuming or replacing it requires a new owner assignment.

The browser harness was adjusted to keep new evidence separate from historical captures. The interrupted run produced a [River Farms startup screenshot](evidence/phase-1/baseline/desktop-north.png). No gameplay code was changed. P1-01 has partial baseline evidence from River Farms only. P1-02 through P1-07 remain unverified for this assignment. Overall art approval remains pending.

### Original objective

Prove that the existing Iron Salvo renderer/game can drive a shared world simulation with real solid collision and repeatable isolated testing. This is an incremental playable slice, not a general engine rewrite or a full world-mechanics implementation.

### Scope of the stopped assignment

- Inspect the actual checkout, current task/evidence, relevant code, direct launch and existing browser regressions. Preserve local newer work and current art. Establish a comparable baseline for motion, camera, layout and cache behavior; inspect the baseline result. Reuse existing source/functions and avoid unnecessary repeat audits.
- Introduce an authoritative world step accepting movement and aiming commands and managing vehicle state with consistent world coordinates and time. Keep camera, input, rendering and cache concerns outside physical decisions. Implement only the basic geometry, type/instance IDs and spatial query needed now (including an opted-in static obstacle), with validated inputs and a documented timestep/sweep strategy.
- Add a small independently registered enemy-free proving ground using existing overhead sprites, with genuine open driving, one or more representative **solid** obstacles (e.g. an existing barn and/or a thin solid fixture, not a declaration that every fence or barn is permanently indestructible), rotated hull collision, hull-aware map bounds and repeatable reset. Both this map and River Farms run the shared code. River Farms can keep scenery-only objects until explicitly migrated; do not add blanket collisions to 13,000 × 10,000 terrain or turn decorative flora into blockers. Retain its default layout/launch, asset quality and controls.
- Provide direct low-cost regression and world verification (pure tests plus actual Chromium input/render observations where feasible) and document launch/reset, configuration assumptions, evidence and limitations. No new image generation required. Use the existing asset family and original renderer. If an essential approach cannot satisfy the criteria, stop dependent work and report the blocker and evidence.

### Acceptance checklist

| ID | Measurable criterion |
|---|---|
| P1-01 | Existing game still opens from index.html directly, River Farms map ID and spawn preserved, existing art and current gameplay-scale rendering remain intact; proving ground selected through the same catalog and same runtime. Both have no unexpected page errors in verified runs. |
| P1-02 | Source and focused tests show a single authoritative world step; no canvas pixels, viewport, camera, or rendered-chunk presence decides physical contact. Stable instance IDs, physical shapes and explicit opt-in static collider are separate from art. Negative/signed coords work. Verify same scripted input under distinct supported update/render cadences within documented tolerance, no large catch-up on suspension. |
| P1-03 | Real input produces measured forward/reverse positions and continuous stationary pivot; measured hull/relative turret headings and firing direction retain existing behavior. Keep demonstration firing feedback only, not a hit/damage mechanic. |
| P1-04 | Drive actual player into a solid obstacle from forward, reverse and diagonal approaches. Result cannot overlap the blocking shape beyond declared numerical tolerance; motion/speed responds, vehicle can back away. Test swept passage across a thin solid fixture and pivot near a corner, including a larger supported step; no tunneling or rotation through wall. Verify hull footprint respects world bounds. Capture actual browser contact evidence and pose/geometry assertions. |
| P1-05 | Re-select/reset the proving ground to a known starting state; successive same command sequences reproduce expected outcomes. Moving away/returning and camera/layout changes don't change stable fixture identity or collision behavior. No hostile entities, AI, mission timers or combat interruption. |
| P1-06 | Existing regressions verify actual displacement, arbitrary hull and independent relative turret motion, both camera modes, desktop and emulated portrait/landscape, aim-drag vs tap-fire, state preservation and preloading/culling. Preserve historical evidence; if an intentionally changed route needs adjustment, document equivalent coverage and reason. |
| P1-07 | Record comparable environment, route, viewport, frame timing and cache measurements (as tooling allows); no material unexplained regression or expanded per-frame scan of every map prop. Record assumptions, tests/commands, snapshots/screenshots and limits in TASK and HANDOFF. No claim of real-device results, production PWA, aesthetic approval or future mechanics based on this task. |

Set explicit test inputs/tolerances before assertions; do not choose them to fit an observed failing result. A failure of a direct test must not be relabeled success. Physical phone/device performance remains unverified without access.

### Excluded

New engine/library or dependency migration; entire-world collision/terrain conversion; terrain modifiers, deep water/ford logic, actual projectile damage, destruction artwork/variants and fires; track/crop damage; new map expansion, mass asset creation, wildlife/livestock, AI, objectives, logistics, engineering, cross-session save, multiplayer, PWA/release packaging, publishing/commits/push unless separately authorized. Existing demo shot visuals remain. Do not modify Blackwater Bay or AGENTS. Do not rename Iron Salvo.

### Original completion and handoff requirements

Record each criterion with direct status, actual environment, measurement, evidence path or reproducible command and limitations; overall outcome per AGENTS. Document the minimal code boundaries, configuration decisions, what is still scenery-only, and any blockers. Report Phase 1 before Phase 2; no automatic expansion. See [docs/WORLD-SIMULATION.md](docs/WORLD-SIMULATION.md), [docs/PROVING-GROUND.md](docs/PROVING-GROUND.md) and [docs/ROADMAP.md](docs/ROADMAP.md).

---
## Previous task records (historical; preserved from reviewed GitHub main)


## Northwest expansion and settlement layout

**Authorization:** Owner requested more playable terrain north and west of the starting farm, road and path clearance across River Farms, more natural settlement placement, and new original buildings and farm/town equipment. **Status:** In progress.

Preserve the starting coordinates and add connected north and west routes. Audit the rendered footprint of roadside objects and verify that buildings and vegetation clear road and path surfaces. Use distinct overhead roofs and equipment, with working yards, roadside town fronts, and separate outbuildings where appropriate. Inspect representative locations in the running game and drive across the former north and west map limits. Preserve the current camera modes, controls, and chunk rendering.

## Expanded playable River Farms

**Authorization:** Owner approved expanding the current playable battlefield while keeping the farm and bridge as the starting area. **Outcome:** SUCCESS for the map expansion and browser checks.

Expand the real `river-farms` map with connected terrain, roads and identifiable landmarks. Preserve the original spawn and crossing, chunk preloading, and existing controls and cameras. Verify actual play beyond the former demo bounds and inspect the added terrain in the browser. Keep game rules, theater progression and other battlefields outside this assignment.

- The production map is 9,600 × 7,200 world units, about 17 times the original area. Its north-up starting screenshot matches the previous rendered PNG byte for byte. New routes link the east hamlet, lower farms, quarry, woodland outpost, and second river crossing.
- Real keyboard input drove past the old limits to x=3,576 and y=2,223 at full forward speed. During that part of the test the terrain cache prepared and retired 77 chunks, peaked at 49, and recorded zero visible cache misses.
- Distant landmarks were inspected in actual browser captures with the tank positioned at each location for the survey. The remaining browser checks for camera, movement, aiming, touch emulation, and terrain caching passed with zero page errors. Physical-device performance remains unverified.

[East hamlet](evidence/expanded-river-farms/east-hamlet.png) · [Lower crossing](evidence/expanded-river-farms/south-crossing.png) · [Southern fields](evidence/expanded-river-farms/southern-fields.png) · [Quarry](evidence/expanded-river-farms/quarry.png) · [Woodland outpost](evidence/expanded-river-farms/woodland-outpost.png) · [Browser results](evidence/expanded-river-farms/browser-results.json)

## Battlefield files and terrain chunk preloading

**Authorization:** Owner approved separate battlefield files, multiple battlefield support, and advance rendering of visible and surrounding terrain chunks. **Outcome:** SUCCESS for the scoped implementation and browser acceptance checks.

Move the existing layout into a map file and preserve its appearance, camera modes and controls. Load maps by stable ID through the same renderer. Populate a surrounding cache before enabling movement, replenish it off-screen, and retire distant chunks. Verify startup, driving, reversal, camera rotation and viewport changes without exposed missing chunks. Verify a second map selection and bounded raster storage with a large test battlefield. Theater progression, unlock rules and new production battlefields remain outside this assignment.

| Criterion | Result |
|---|---|
| Battlefield data and selection | The original layout loads as `river-farms` from `maps/river-farms.js`. The same catalog loaded a second 96,000 × 72,000-unit verification map with a distinct ID and spawn. |
| Starting view and background loading | The browser found all 49 starting chunks present before play. On the large test map it drove at full speed for roughly 993 units, rotated in hull-up, and reversed roughly 451 units. It built 28 chunks off-screen and retired 28, with zero visible cache misses. |
| Bounded rendering storage | Peak resident terrain chunks were 49 in the large-map run. Finished raster storage was about 37 MiB for the cache, stitched view, and chunk scratch surface. This is a pixel-buffer estimate, not total browser memory. |
| Seams and visual preservation | Inspected north-up, hull-up, and emulated portrait captures. Compared 14,880 seam-adjacent pixels at matching north-up framing against the previous renderer. The mean maximum RGB-channel difference was about 0.06 on a 0–255 scale. |
| Regression checks | Movement, aiming, camera modes, and emulated portrait and landscape controls passed with zero page errors. Physical-device frame pacing and memory remain unverified. |

Evidence is in [terrain-chunks](evidence/terrain-chunks/), including the [demo](evidence/terrain-chunks/desktop-north.png), [large verification map](evidence/terrain-chunks/large-map-hull-up.png), and [browser results](evidence/terrain-chunks/browser-results.json). Reproduce with `node tools/verify-browser.mjs`.

## Gameplay-scale texture clarity

**Authorization:** Owner follow-up requesting sharper rendered features. **Outcome:** PARTIAL pending owner visual approval.

Improve the readability of grass, gravel, and foliage at gameplay scale using the existing artwork. Preserve soft terrain transitions and cast shadows. Compare browser renders at matching north-up framing, inspect a rotated camera and portrait render, and rerun the existing browser acceptance checks. Preserve world layout, artwork perspective, camera behavior, and controls.

The renderer now applies the road, yard, water, and bank textures through feathered masks. Grass, dirt, and foliage use game-scale detail variants generated from the same artwork by `tools/prepare-art.ps1`. Preprocessing keeps the direct `index.html` launch working without browser pixel reads.

The first sharp render exposed a grid of grass tile joins. The resampler now reflects out-of-bounds samples at the tile edges, keeping the opaque textures opaque through the joins. The final north-up, rotated, and emulated portrait captures were inspected for the dark seams. The browser acceptance suite passed.

Evidence includes matching [before](evidence/true-overhead/desktop-north.png) and [after](evidence/texture-clarity/desktop-north.png) north-up captures, [hull-heading-up](evidence/texture-clarity/hull-up-1.png), [emulated portrait](evidence/texture-clarity/mobile-portrait.png), and [browser results](evidence/texture-clarity/browser-results.json). The road and water gained the clearest surface detail. The smallest foliage still loses some detail at portrait scale.

## True-overhead environmental artwork correction

**Authorization:** Explicit owner assignment. **Outcome:** PARTIAL. The revised perspective was inspected in the live renderer and browser regressions passed. Owner aesthetic approval remains pending.

The prior allowance for angled environment sprites is superseded. Audit each active world asset, replace failed perspectives with detailed 90-degree overhead artwork, and retain satisfactory sprites. Integrate with local placement, scale and shadow adjustments. Inspect the actual north-up scene first, then the same world in hull-heading-up at multiple hull headings. Capture screenshots and rerun the motion, aiming, controls and camera regressions. Keep other visual tuning outside this correction.

| Criterion | Result |
|---|---|
| Active asset perspective | Inspected all 18 active sprites or ground textures individually. Replaced the house, barn, shed, conifer, rocks, reeds and flower tufts with seven new plan-view sprites. Retained the 11 satisfactory tank layers, terrain textures, overhead broadleaf canopies and shrub, bridge, and fence. |
| North-up scene and bridge | Inspected the roof-only buildings and overhead vegetation in the browser first. The local farm lane now passes between the new roof footprints. The retained bridge reads correctly and joins the road at both ends in the normal crossing and 26° diagonal test. |
| Hull-heading-up and lighting | Inspected the same area at two different hull headings. Browser checks verified that building and bridge placements, axes and cast-shadow direction follow the same camera transform. |
| Movement, aiming and controls | Chromium verified forward and reverse displacement, a complete stationary hull turn, independent turret aim, both camera modes, keyboard and mouse, and emulated portrait and landscape touch controls. The final run recorded zero page errors. Physical phone performance remains unverified. |

[North-up](evidence/true-overhead/desktop-north.png) · [Hull-up first heading](evidence/true-overhead/hull-up-1.png) · [Hull-up second heading](evidence/true-overhead/hull-up-2.png) · [Tank on bridge](evidence/true-overhead/desktop-hull.png) · [Diagonal crossing](evidence/true-overhead/diagonal-crossing.png) · [Browser measurements](evidence/true-overhead/browser-results.json)

Native image-generation sources and [prompts](art-source/TRUE-OVERHEAD-PROMPTS.md) are in `art-source/`. `tools/prepare-art.ps1` exports the reusable runtime sprites. Run `node tools/verify-browser.mjs` to reproduce the browser checks.

**Future visual tuning.** Meadow textures repeat at wide scale, dirt transitions have soft edges, and road surfaces and riverbanks remain less detailed than roofs and bridge planks. Some reeds and rocks sit isolated from the banks. The smaller assets and roof details read less clearly at portrait zoom. Relative object sizes, foliage distribution and shadow contrast remain provisional. No gameplay or broader art redesign was part of this correction.

## Environmental perspective and orientation correction

**Authorization:** Explicit owner assignment. **Outcome:** PARTIAL. The correction passed visual inspection and browser checks. Task 001 owner aesthetic approval remains pending.

Preserve the current Canvas 2D demonstration and correct environmental perspective, bridge and road alignment, and world-space lighting. North-up is the authoritative composition and first visual check. Buildings and directional vegetation have consistent world-space facing. Bridges use reusable true overhead art and join both road approaches at each tested angle. Verify the same world in hull-heading-up at multiple headings, check hull and relative turret rotation, and capture actual browser evidence. Record remaining graphical tuning opportunities without expanding into a redesign.

| Criterion | Result |
|---|---|
| North-up perspective | Verified visually and by placement checks. All eight buildings and 176 trees retained a consistent world heading. The existing building and vegetation artwork was retained. The fence now uses overhead art so its north-south and east-west sections share the same perspective. |
| Overhead bridge and road joins | Verified in the normal east-west crossing and a 26° diagonal test using the same renderer. Both roads meet their bridge entrances. The tank is visible between the rails in the hull-up crossing view. |
| World lighting and hull-heading-up | Verified at approximately 43° and 123° hull headings from the same position. Building and bridge world positions, object headings, and road connections stayed fixed. The sprite axes and shadow direction projected through the same camera rotation. |
| Tank, controls, and runtime | Chromium checks passed for independent hull and turret motion, both camera modes, movement, and emulated touch in portrait and landscape. Zero page errors. |

Evidence in [environment-orientation](evidence/environment-orientation/) includes [north-up](evidence/environment-orientation/desktop-north.png), [diagonal crossing](evidence/environment-orientation/diagonal-crossing.png), [hull-up at 43°](evidence/environment-orientation/hull-up-1.png), [hull-up at 123°](evidence/environment-orientation/hull-up-2.png), [tank on the bridge](evidence/environment-orientation/desktop-hull.png), and [browser measurements](evidence/environment-orientation/browser-results.json). Reproduce with `node tools/verify-browser.mjs`. The diagonal placement is a verification scene. The standard demonstration uses the east-west crossing.

New reusable assets are `assets/bridge-overhead.png` and `assets/fence-overhead.png`. [Source prompts](art-source/ORIENTATION-PROMPTS.md) and source PNGs are in `art-source/`. The asset build remains `tools/prepare-art.ps1`.

### Observed graphical refinements for a future assignment

- Relative scale and zoom. The tank fits on the deck with modest rail clearance. At portrait zoom, small posts and low vegetation can be hard to read. Building and tree scale remains provisional.
- Ground and roads. Repeated grass patterns are visible in open areas. Texture resolution reads unevenly between the sharp bridge planks and softer ground. Grass-to-dirt transitions, wheel-worn road detail, and riverbank contours could use more definition.
- Vegetation. Groves frame the farm and crossing. Some open ground is sparse, while isolated reeds or rocks appear disconnected from the bank.
- Shadows and cohesion. The consistent cast direction reads best under larger structures, with less depth under small props. The sharp plan-view infrastructure contrasts with softer terrain and the illustrated building façades. Overall aesthetic approval remains with the owner.

## Task 001: Artwork and Rendering Feasibility

**Authorization:** Explicitly assigned by the owner. **Status:** Demonstration implemented. Final aesthetic approval is pending.

Demonstrate a visually convincing, reusable top-down 2D foundation with original artwork. Graphical quality is the primary criterion. Use the local Blackwater Bay project as a strictly read-only reference, and adapt proven patterns or material where relevant under DESIGN.md. Keep Iron Salvo and `iron-salvo` as the permanent game name and identifier. Art style, setting, world design and handling choices for the demonstration are provisional.

## Scope and deliverables

- Establish whether native image generation is usable. If needed, assess available authorized alternatives. Stop dependent work if no suitable method exists.
- Produce separate transparent, overhead hull and turret/barrel artwork with aligned rotation origins, recognizable details, and cohesive shading. Deliver individually reusable grass and dirt textures, roads and paths, vegetation, rural buildings, water and riverbanks, a crossing, rocks, fences and environmental details with convincing shadows.
- Deliver a small interactive scrolling battlefield, source, configuration, asset-generation sources where applicable, and a simple launch method. Provide actual screenshots, direct verification results, a reuse report, and graphics assessment.
- Demonstrate forward and reverse movement, continuous hull rotation including stationary turning, relative turret rotation, smooth camera following and world scrolling, both camera modes, desktop controls, and basic mobile interaction. Preserve viewport-filling play and the overlaid drive and aim sticks in portrait and landscape, including center-tap firing and state preservation. Firing feedback is scoped to the demonstration.
- Exclude 3D and directional vehicle frames, full combat, AI, construction, logistics, multiplayer, missions, persistence, map editors, backends, and production deployment. No publication or delegation is authorized.

## Acceptance record

| Criterion | Direct verification | Result |
|---|---|---|
| Detailed cohesive tank and environment, believable scale and perspective, terrain transitions, variation, shadows and readable rotation | Generated source and 18 reusable PNGs inspected. Browser captures show the village and crossing at different locations and headings, including portrait and landscape. Tank detail remains legible during sprite rotation. The road texture and shoreline transitions read softer than the tank and structures, and the grassy undergrowth repeats across larger views. | Pending owner aesthetic approval |
| Forward/reverse displacement and continuous hull rotation, including in place | Browser input moved the tank 116.9 world units forward and 58.2 in reverse. Sampled hull rotation reached 6.60 radians with zero pivot displacement. | Verified |
| Independent relative turret and absolute firing direction | Aiming changed the relative angle while the hull and camera stayed fixed. The measured firing angle matched the sum of the hull and turret angles. The selected relative angle persisted during a stationary hull turn without new aim input. | Verified |
| Camera and world scrolling | Verified north-up and hull-up rotations, the screen-space direction of the hull, camera follow via a landmark's screen displacement, and identical tank state on mode changes. | Verified |
| Responsive desktop and mobile behavior | Exercised desktop keyboard/mouse and emulated 414×860 portrait and 860×414 landscape viewports. Verified simultaneous drive/aim, single center-tap shot, no shot on aim drag, cancellation and state preservation during resize. Actual physical phone behavior and performance remain unverified. | Verified in Chromium emulation and desktop browser input |
| Working demonstration without significant runtime errors | Built reusable art with `tools/prepare-art.ps1`, and launched from `index.html` in Chromium. The final acceptance run recorded zero page errors and generated the four screenshots and measurements. | Verified |

## Closure

**Outcome: PARTIAL.** Task 001 is ready for the owner's visual evaluation. The functional checks and browser evidence cover the demonstration. Aesthetic acceptance remains pending. Terrain and structures are visual scenery. Production installation, release work and full combat remain outside this task.

A surface-refinement attempt coincided with startup timeouts in the headless test. The shipped scene retains softened terrain transitions and reuses pre-rendered shadows. The final headless run loaded the page and reached the playable state in about 2.4 seconds in the test environment.

- Launch `index.html`. Runtime files are `index.html`, `style.css`, `config.js`, `battlefield.js` and `game.js`.
- Captures: [desktop north-up](evidence/desktop-north.png), [desktop hull-heading-up](evidence/desktop-hull.png), [mobile portrait](evidence/mobile-portrait.png), [mobile landscape](evidence/mobile-landscape.png).
- Reproduce the browser checks using `node tools/verify-browser.mjs`. See [measurements](evidence/browser-results.json) and the [implementation and reuse notes](docs/TASK-001.md).
- Native image generation was used successfully. See [prompts](art-source/PROMPTS.md), source atlases and crop regions in `art-source/`, and processed sprites in `assets/`.
- The next authorized decision is owner aesthetic acceptance. Further development requires a separate assignment.
