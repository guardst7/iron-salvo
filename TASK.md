# Iron Salvo — Current Task Record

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
