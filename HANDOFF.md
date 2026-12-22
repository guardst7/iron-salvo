# Iron Salvo — Development Handoff

**Fuel consumption multipliers:** Owner-authorized implementation is recorded in [TASK.md](TASK.md). Global value is in `config/gameplay/tuning.json` (10.0); each motorized vehicle has `fuelConsumptionMultiplier: 1.0` in its existing tuning file. The effective multiplier is their product, applied to existing accepted powered-distance / terrain-MPG consumption. Automated and live gameplay verification status is recorded with the task.

**Future vehicle recovery.** The owner wants play to continue after vehicle destruction through a nearby vehicle swap on foot or recovery when no suitable vehicle is nearby. Longer walks and tow-truck recovery are later possibilities. The current build still shows the restart dialog after destruction. [Owner’s vision](DESIGN.md#continuing-after-vehicle-destruction)

**Localized crash damage and field repair are ready for local Brave playtest.** Vehicle crashes dent the side or end that made contact. Strong impacts can fracture nearby glass. Drive the box-bodied maintenance truck east of the wooden bridge, stop alongside a damaged vehicle, and press **R** or tap **Repair…**. Brave verified localized dents, glass damage, distinct shell marks, repair interruption, and completed touch repair. Owner visual review is pending. [Playtest directions](docs/VEHICLE-PLAYTEST.md#crash-damage-and-repair) · [Current task](TASK.md#localized-vehicle-crash-damage-and-field-repair)

**Driveable vehicles ready for local playtest.** Stop alongside a parked vehicle and press **E** or tap **Switch to…**. The crew member crosses on foot before the target engine starts. The five tractors and eight new parked vehicles are driveable. Brave verified obstruction handling, keyboard and emulated-touch switching, the light tank turret, different ford outcomes, and the fuel-truck damage sequence. The original tank still passed the river regression. [Marked routes](docs/VEHICLE-PLAYTEST.md) · [Current task](TASK.md#driveable-vehicles-and-vehicle-switching)

**River Farms playtest build.** The local checkout has deep water, shallows, and same-bank recovery. Brave verified intact crossings, partial submersion, stationary and moving collapse cases, and recovery. The existing crossings now use wooden, steel, and stone/concrete decks. The wooden span supports spreading animated fire. [Marked playtest routes](docs/RIVER-PLAYTEST.md) · [Current task](TASK.md#river-farms-traversal-recovery-and-destructible-bridges)

**Ford checkpoint.** North Meadow, South Meadow, and Lower River are natural gravel shallows confined to the channel. Brave compared rendered banks with and without the ford, drove every crossing in both directions, and verified sinking and entry-bank recovery after leaving the shallows. The nearest bridge is at least 1,211 world units from each ford center. [Marked views](docs/RIVER-PLAYTEST.md#find-the-fords) · [Ford measurements](evidence/river-farms/fords/browser-results.json)

**Collapsed spans.** The owner identified dirt showing beneath a broken bridge. The updated terrain order leaves the river visible in the gaps. Desktop Brave sampled open water at the failed wood, steel, and stone/concrete spans and verified collapse and recovery. [Corrected screenshot](evidence/river-farms/bridges/wood-gap.png) · [Bridge measurements](evidence/river-farms/bridges/browser-results.json)

**Date:** 2026-12-16

**Handoff state:** River Farms now blends firm-ground and grass handling under the tank's tracks. Desktop Brave verified the handling difference, mixed-surface transitions, and the existing visual, contact, and barn scenarios.

## Current task handoff — fuel and logistics

**Authorization:** The owner authorized implementation of the fuel and logistics system recorded at the top of [TASK.md](TASK.md), superseding the mobile bridgelayer task as current work while preserving its historical record. Complete all authorized phases and verify against the pasted assignment's acceptance requirements.

**Approved measurement decisions:** Use **6.2 world units per foot** for physical-distance calculations, including fuel miles and transfer reach in feet. Keep world coordinates and physics unchanged. [DESIGN.md](DESIGN.md#physical-distance-and-future-vehicle-speed-direction) also records future vehicle development guidance: the medical Jeep's actual configured gameplay speed is the reference for future relative speed tuning, using preliminary historical top-speed ratios. That speed work is separate and not authorized in this fuel assignment.

**Implemented:** All 14 vehicle types now have individual engine tank/MPG configuration and auxiliary/transfer settings in their existing `tuning.json`. Runtime consumption uses accepted powered distance and sampled surface class, with exhaustion disabling engine movement. Engine/auxiliary gauges and keyboard/button refueling controls are wired. The separate firm-ground depot south of the post has a marked bay, two overhead bulk tanks, pump, drums, open approach/exit and parked fuel truck. The mud/deep-mud/water proving ground and its practice spawn were moved south by 1,600 world units.

**Files modified during the current session:** Source, map, CSS, HTML, per-vehicle tuning JSON, original fuel depot artwork/object definitions, runtime verification harnesses, evidence images/results, `TASK.md`, `DESIGN.md`, and this handoff. The PWA regression exposed and fixed an overlap where the fuel-action bar intercepted the existing install button. Updated terrain startup screenshot evidence matches the new UI layout.

**Verification:** `node tools/verify-browser.mjs --fuel-depot` passed: all 14 profiles present and exhausted through the runtime consumption function at each of their paved, unpaved and off-road MPG values (42 full-tank runs); road/yard/grass mapped to paved/unpaved/off-road; player-driven depletion stopped at zero; depot engine refuel restored measured movement; self-refuel and engine/auxiliary UI buttons conserved gallons; prohibited, empty-source, full-tank, out-of-reach and moving-target transfers moved zero; depot auxiliary service moved 2 gallons. The largest vehicle cleared approach/bay/exit poses and a collision-swept entry, turn, bay, and exit route. Depot assets and unpaved classification passed. In powered movement, the player tank traveled 132.63 world units forward using 0.01266 gallons, then 95.78 units in reverse using 0.00914 gallons. Mud recovery passed with the tracked tank crossing deep mud and both heavy rig and light wrecker winching the bogged truck free. Entity/config tests passed 5/5. Terrain resistance, collisions and roster regressions passed. `node tools/configuration-pwa-check.mjs` passed install controls, offline play/config retrieval, mobile control checks and release update. Evidence and commands are in [docs/FUEL-AND-LOGISTICS.md](docs/FUEL-AND-LOGISTICS.md) and [evidence/fuel-logistics](evidence/fuel-logistics/). Physical mobile handset behavior remains unverified; the automated swept route is collision geometry, not a hands-on run with the recovery rig.

**Roadblocks:** None. The old PWA install regression was caused by the fuel UI overlapping its install button and passed after moving the fuel controls below that panel.

**Fuel transfer defects fixed:** A receiver's `prop.moving` flag is a persistent spatial-index/cache marker set after movement, not a live motion state. It was incorrectly blocking transfers to parked vehicles. Eligibility now uses actual speed and collision motion. Also, the transfer button used to request exactly one second of flow per click, then close the menu. It now starts a continuous, game-paced transfer; vehicle tuning sets 140 GPM so a 90-gallon engine tank fills in about 39 seconds. A progress bar shows fill state, the button becomes a stop control, and transfer ends when full, empty, moved, out of reach, or manually stopped with the button or Esc. The automated browser regression checks a complete 39-second refill and manual stop. The tank's auxiliary transfer remains unavailable because it has no auxiliary capacity.

**Fuel UI follow-up:** The action row is now the **Fuel** dropdown beside Map, Vehicles and Settings. Transfer labels identify the receiver tank, the menu explains the active vehicle's auxiliary tank is the source, and the gauge names the controlled vehicle. **Dump engine fuel** empties only the active engine tank, stops powered movement, preserves auxiliary and other vehicles' fuel, and disables at empty; depot refueling restores fuel. Desktop and portrait/landscape touch checks passed, and the updated offline PWA package passed.

**Auxiliary fuel dump:** Added **Dump auxiliary fuel** as a separate test action. It empties only the active vehicle's auxiliary tank, leaves engine and other vehicles' fuel unchanged, and disables at empty. The Fuel menu now contains seven actions.

**Field Repair Post south wall:** Extended the sandbag perimeter to y=2,900 to enclose the fuel depot, moved the practice recovery rigs south of the wall, and aligned the south gate with the depot bay approach. The gate's hinge is at the west edge of the opening; its closed collision spans the bay centerline. `node tools/verify-browser.mjs --fuel-depot` and `node tools/verify-browser.mjs --loaded-tow` passed, and the regenerated north-up overview is `evidence/fuel-logistics/fuel-depot-base-overview.png`. The broader `--repair-post` run currently times out while driving through the north/west checkpoint before reaching its south-gate checks; that whole-map regression remains unverified.

**East road gate:** Opened the east perimeter at the dirt road and added an automatic gate. `node tools/verify-browser.mjs --east-road-gate` passed collision-span, wall-continuity, and driven crossings in both directions; the gate opened and closed on each pass. [Closed gameplay screenshot](evidence/field-repair-post/east-road-gate/east-road-gate-closed.png) · [open gate screenshot](evidence/field-repair-post/east-road-gate/east-road-gate-open.png)

**Fuel depot marking:** Matched the visible depot outline and label to the service bay style, keeping the larger functional fuel bay bounds intact. The fuel-depot browser test passed and regenerated [fuel-depot-gameplay.png](evidence/fuel-logistics/fuel-depot-gameplay.png).

**Gate guard shacks:** Added one shack close to the inside fence beside each new gate, matching the north-gate reference and keeping the road lanes open. The east-road and loaded south-gate checks passed after final placement. [East gate screenshot](evidence/field-repair-post/east-road-gate/east-road-gate-closed.png) · [South depot gate screenshot](evidence/loaded-tow/loaded-gate.png).

**Service-bay clearance:** Removed the unrelated shack west of the service bay square. The loaded-tow test passed after removal, and [service-bay-portrait.png](evidence/loaded-tow/service-bay-portrait.png) shows the bay approach clear.

**Large service-bay tent:** Added a plain dark-olive, top-down canvas tent (no medical cross) beside the service bay in the cleared space. Its damage profile matches the other canvas tents. Entity configuration passed, and the loaded-tow service route passed with the tent present. [Gameplay-scale service-bay view](evidence/loaded-tow/service-bay-portrait.png).

**Rotated depot tents:** Preserved the original service-bay tent and added two matching tents west of the fuel-depot tanks at `x=-3410, y=2550` and `x=-3410, y=2675`, each rotated 90 degrees and center-aligned. Their top-down artwork carries no medical insignia. Removed the validator-wide building-rotation prohibition per owner direction. Entity configuration passed 1/1; fuel-depot geometry and both tent collision clearances passed. `--loaded-tow` also passed with the service-bay tent retained. [Depot view](evidence/fuel-logistics/fuel-depot-gameplay.png).

**Developer debug menu:** Press lowercase **u, i, o** to open the hidden menu. **Teleport location** moves the current vehicle to a post, service bay, fuel depot, mud course, ford, or bridge without a reload. **Change vehicle** directly takes control of an operational map vehicle; its position, condition, and fuel remain intact. **Swap vehicle** changes the type of the currently driven vehicle in place, keeping its location and heading while leaving other map vehicles untouched. Menu actions work with touch after opening from the keyboard sequence. The shell uses registered expandable items for future debug actions. `node tools/verify-browser.mjs --debug-menu` verifies all three actions, touch, and local and packaged paths. [Debug menu screenshots and results](evidence/debug-menu/).

**HUD menu cleanup:** Moved the North-up / Hull-heading-up camera selector under **Settings**, removing it from the always-visible HUD while preserving both modes. `node tools/verify-browser.mjs --settings-camera` passed desktop mouse and emulated mobile touch checks. [Settings screenshots and results](evidence/menu-cleanup/camera-selector/).

**Collapsible icon menu:** The HUD has Map, Vehicles (car), Settings, and Fuel icons with a right-edge collapse and reopen tab. Browser checks covered desktop and emulated portrait, landscape, and narrow mobile layouts. [Screenshots](evidence/icon-menu/).

**Mobile Fog of War:** Phone-sized and touch-first layouts automatically turn Fog of War off, save the off preference, and disable its Settings checkbox. Desktop retains the user preference. The code is in `js/exploration.js`. The Pages deployment for commit `847ef9d` completed successfully. Direct fog-state emulation has not yet been verified; `node tools/verify-browser.mjs --debug-menu` passed but does not exercise fog behavior.

**Responsive fuel dashboard:** Replaced the text readout with smaller graphical engine and auxiliary dials driven by actual fuel state. Removed the crowded `90/90 gal` and `N/A` captions; accessible labels retain live gallons and capacity. Desktop shows the panel in the lower-right safe area; touch layouts center it between the joysticks. `node --check js/game.js`, `node --check tools/verify-browser.mjs`, and `node tools/verify-browser.mjs --fuel-dashboard` passed, covering full/low fuel values and 1280×720, 1280×960, 2560×1080, 390×844, 320×568, and 844×390 layouts without touch-control overlap. [Screenshots and measured results](evidence/menu-cleanup/fuel-dashboard/).

**Direct service-bay repair:** Any active damaged, non-burning vehicle can repair in the marked bay without a tow rig. Stop with its full footprint inside and press **R**, click, or tap **Repair vehicle**; stay stopped in the bay for eight seconds. Jeep and Light Tank runtime checks passed for damage restoration, click/touch/keyboard input, full-footprint bay eligibility and interruption after leaving. Existing loaded-tow service and maintenance-truck repair regressions passed. [Runtime measurements and screenshots](evidence/field-repair-post/service-bay-repair/) · [Task record](TASK.md#owner-authorized-follow-up--repair-a-driven-vehicle-in-the-service-bay).

**Installable release.** GitHub Pages first published commit `04b4a6c` and updates automatically on pushes to `main`. Brave confirmed the public build was installable and relaunched it offline. Offline startup and updates reuse Blackwater Bay's verified-file cache strategy. Iron Salvo applies a waiting update through **Update and restart**. Touch driving, aiming, tap-to-fire, and orientation changes passed emulated checks in Brave. Physical handset installation remains unverified. [Play Iron Salvo](https://guardst7.github.io/iron-salvo/) · [Hosted evidence](evidence/pwa/hosted/browser-results.json) · [Local evidence](evidence/pwa/browser-results.json)

**Windows install check.** Iron Salvo is installed with a verified desktop shortcut in its own Brave profile. The original Brave profile offered to open the Iron Salvo URL in Open Foto Touch and was left as configured. [Task record](TASK.md#desktop-installation-in-brave)

**Two-track trails.** River Farms has three paired-rut routes sized from the red and green tractors. Desktop Brave verified the new surfaces and scenery placement. The owner approved the current appearance and deferred making the ruts messier to a later tuning pass. [Design and locations](docs/TERRAIN.md#two-track-trail-rollout) · [Spawn screenshot](evidence/farm-trail-rollout/verified/desktop-north.png) · [Rollout measurements](evidence/farm-trail-rollout/verified/browser-results.json)

| Rollout checkpoint | Status |
|---|---|
| Corrugated barn | Verified in Brave at all 3 placements. Both added barns took localized bumps, breached under ramming, and admitted the tank into the opening. [Evidence](evidence/object-rollout/barn/) |
| Red tractor | Verified in Brave at both placements. The west tractor moved, tipped, and exploded where it settled. [Evidence](evidence/object-rollout/red-tractor/) |
| Green tractor | Verified in Brave. All 3 placements have clear starting footprints. The west tractor tipped and wrecked at its displaced position using matching green art. [Evidence](evidence/object-rollout/green-tractor/) |
| Farm cart | Verified in Brave. All 6 placements are enabled and begin clear of solid fixtures. The starting cart tipped and broke into a wood-and-wheel wreck at its moved position. [Evidence](evidence/object-rollout/farm-wagon/) |
| Red-roof barn | Verified in Brave at all 4 placements, with input testing on the starting-area red barn. Local bump and shell art accumulated, and a ram opened a drivable lane. [Evidence](evidence/object-rollout/red-barn/) |
| Shed | Verified in Brave at all 3 placements. The quarry shed took separate bump and shell wounds, then collapsed and became passable after a ram. [Evidence](evidence/object-rollout/shed/) |
| Clay-tile house | Verified in Brave. All 6 placements are enabled. Real bumps and shells made localized wounds and repeated shells destroyed the starting farmhouse. [Evidence](evidence/object-rollout/house/) |
| town-cottage | Verified in Brave. All 5 placements are enabled, with localized impact art and verified structural failure. [Evidence](evidence/object-rollout/town-cottage/) |
| inn | Verified in Brave. All 2 placements are enabled, with localized impact art and verified structural failure. [Evidence](evidence/object-rollout/inn/) |
| market-shed | Verified in Brave. All 3 placements are enabled, with localized impact art and verified structural failure. [Evidence](evidence/object-rollout/market-shed/) |
| store | Verified in Brave. All 2 placements are enabled, with localized impact art and verified structural failure. [Evidence](evidence/object-rollout/store/) |
| Chapel | Verified in Brave. The chapel took localized impacts and collapsed into slate and masonry rubble. [Evidence](evidence/object-rollout/chapel/) |
| slate-farmhouse | Verified in Brave. All 5 placements are enabled, with localized impact art and verified structural failure. [Evidence](evidence/object-rollout/slate-farmhouse/) |
| granary | Verified in Brave. All 4 placements are enabled, with localized impact art and verified structural failure. [Evidence](evidence/object-rollout/granary/) |
| workshop | Verified in Brave. All 3 placements are enabled, with localized impact art and verified structural failure. [Evidence](evidence/object-rollout/workshop/) |
| machine-shed | Verified in Brave. All 5 placements are enabled, with localized impact art and verified structural failure. [Evidence](evidence/object-rollout/machine-shed/) |
| cabin | Verified in Brave. All 3 placements are enabled, with localized impact art and verified structural failure. [Evidence](evidence/object-rollout/cabin/) |
| privy | Verified in Brave. All 6 placements are enabled, with localized impact art and verified structural failure. [Evidence](evidence/object-rollout/privy/) |
| Integrated River Farms | Verified in desktop Brave. All 66 target placements are enabled. All 13,259 drawing records and three before-and-after views matched the baseline. Solid contact and the starting barn's fire and breach passed. [Map integration](evidence/object-rollout/integration/) · [Barn regression](evidence/object-rollout/barn-regression/) |
| Rolling hay bales | All 15 bales are wired to the movable-object system. Desktop Brave verified separate motion, a hard-hit tumble, rest, and footprint tracking at the starting farm. The east stack moved 13 world units clear of a barn wall. [Evidence](evidence/hay-rollout/) |
| Road and grass handling | The main road is now 73 units wide. Brave measured 168 on road and 111.3 on grass. A run 12 units off the tested centerline kept six road samples and full speed. All object placements, narrow lanes, and the off-road barn ram were checked. [Current evidence](evidence/road-width/) |

**Working directory:** `C:\Repos\iron-salvo`  
**Read-only reference:** `C:\Repos\blackwater-bay-enhanced-v2` or <https://github.com/guardst7/blackwater-bay>

## 1. Purpose and authority

Iron Salvo is a Bolo-inspired top-down tactical tank game for desktop and mobile. The owner directs the product; AI agents are responsible for implementation, original artwork, integration and routine verification. The owner must not be required to produce assets or babysit development.

This handoff summarizes the current state for a new Codex or other development-agent session. It does not replace the governing documents or authorize work. Read the following in order:

1. Global agent policy (for Codex, normally `%USERPROFILE%\.codex\AGENTS.md`).
2. [AGENTS.md](AGENTS.md) — project-specific execution rules.
3. [DESIGN.md](DESIGN.md) — authoritative requirements, approved decisions and open questions.
4. [TASK.md](TASK.md) — current authorization, deliverables, acceptance criteria and evidence.
5. [README.md](README.md) — index to supporting documentation; consult the documents relevant to the assigned task.

If this handoff is stale, use the governing documents and latest explicit owner-authorized decisions. Do not resolve conflicts by inventing a new requirement. Record authorized changes in the appropriate governing document before dependent implementation.

## 2. Established product direction

| Area | Approved baseline |
|---|---|
| Rendering | Top-down 2D world; continuous rotation of moving vehicles. |
| Artwork | Detailed, original AI-created artwork, composed in authoritative north-up world space. All world assets use a 90-degree overhead view. Style remains open. |
| Tank | Overhead hull and independently rotating turret; turret angle is relative to hull heading. |
| Camera | Player-selectable north-up and hull-heading-up modes. Hull-heading-up rotates the completed world and its shadows as a whole. Turret aiming does not rotate the world. |
| Mobile | Portrait and landscape; same simulation, responsive viewport and overlay controls. Preserve game state through orientation changes. |
| Touch | Left joystick drives/steers; right joystick aims; center tap of right joystick fires. |
| Desktop | Keyboard and mouse; responsive viewport. |
| Application | Installable PWA with offline single-player gameplay, following Blackwater Bay where practical. |
| Reuse | Inspect Blackwater Bay and reuse suitable existing systems rather than reinventing them. Keep the reference project unchanged. |
| Ownership | Agents create all artwork and implementation. No unauthorized third-party art or paid services. |

Full requirements are in DESIGN.md, including R-01 through R-13. A candidate feature in the roadmap or supporting documents is not an approved requirement.

## 2a. Owner's vision and proposed work

The owner is exploring a responsive French countryside after D-Day. Barns can show different damage from ramming and shelling, trees can fall, farm equipment can break, and driving through crops can leave a visible path. Deep rivers can sink a tank while shallow fords may offer a crossing. Combat and objectives will have their own design discussion.

The stopped Phase 1 is retained as history. The owner's current plan for map objects starts with visual parity on River Farms, then verifies solid contact on the existing map before designing damage. The owner offered optional driving feedback after routine verification. [Task record](TASK.md) · [Map object plan](docs/MAP-OBJECTS.md)

The docs package is a proposal until the owner assigns a phase. Do not require the owner to re-explain the vision or to approve every routine implementation choice. Do not mark the prior northwest expansion or aesthetic review complete solely because a new phase has been proposed. Reconcile original task status against local evidence and preserve it.

## 3. Prior failure and lessons to retain

A separate procedural 3D tank demonstration was attempted before returning to the original top-down direction. Its reported visual quality fell short of the target, and a movement check measured a speed readout rather than actual displacement. It did not establish the required 3D asset-production capability. It is not Iron Salvo's technical foundation.

- Do not resume full 3D or directional-frame vehicle rendering without explicit owner authorization.
- Do not treat attractive concept artwork as proof of usable assets or runtime graphics.
- Use true overhead artwork for vehicles and environmental assets. Use roof, canopy, texture and shadow details to convey height.
- Verify actual image-generation access before relying on it; skill documentation alone is not proof.
- Validate the critical assumptions for the authorized task before investing in dependent work. Inspect actual rendered output, not merely object counts or build success.
- Report exactly what tests measure; do not substitute a UI readout for observed or measured game behavior.
- Do not solve a failure by silently reducing quality, scope or requirements. Stop dependent work when a fundamental assumption fails; report evidence and options.

These lessons supplement, not replace, AGENTS.md. Do not impose arbitrary resource or agent limits. Use delegation when explicitly authorized, and remain accountable for integration and verification.

## 4. Current state and evidence

| Item | State at handoff |
|---|---|
| Project name and local folder | Selected and created by the owner. |
| Governance/documentation | Governing files and supporting documentation are present and were reviewed locally. |
| Implementation | Local Task 001 browser demonstration runs from `index.html`. |
| Artwork | Original tank layers and reusable environment textures and props are in `assets/`. Generated originals and prompt sources are in `art-source/`. |
| Reference audit | Blackwater Bay Canvas 2D, movement, camera, input, responsiveness and configuration patterns informed Task 001. See `docs/TASK-001.md`. Its original checkout is strictly read-only. |
| Engine | Canvas 2D in Task 001. Production engine decision remains open. |
| Image-generation capability | Native tool executed successfully and supplied the reusable source images. |
| Runtime tests | Browser evidence is in `evidence/`. Physical mobile performance, PWA installation and offline PWA behavior remain unverified. |
| Git/release | GitHub main exists at the reviewed commit; local newer work is unknown. Production publishing/release remains outside Task 001. |
| Prior recorded tasks | TASK retains the northwest expansion record and the stopped Phase 1 assignment. |

The previous 3D implementation is separate. Do not import or modify it as part of this handoff.

## 5. Open decisions

Final art style, historical specificity and factions, future maps, tank handling, combat, engineering, logistics, objectives and opponents, release scope, engine choice, licensing and deployment remain open. Retention of environmental changes, saves and multiplayer are open design decisions. See [DESIGN.md](DESIGN.md) and [docs/GAMEPLAY.md](docs/GAMEPLAY.md).

Do not make all future decisions a prerequisite to an authorized narrow task. Resolve routine implementation details autonomously within its scope. Seek authorization only for unresolved decisions that materially affect the assignment or for material changes to the approved direction.

## 6. Receiving-agent startup

- Read the authority documents above; confirm the working directory and current TASK.md status.
- If the task is not assigned, report readiness and the actual outstanding authorization. Do not generate assets, install dependencies, scaffold the game or begin speculative implementation.
- If the owner supplies a new explicit assignment, record its scope and acceptance criteria in TASK.md, then execute it autonomously within AGENTS.md and DESIGN.md. Do not demand redundant approval merely to record a clear directive.
- For authorized swarm work, follow the [supervised swarm standard](docs/AGENT_SWARM_STANDARD.md). Use its reconciliation record to verify the candidate, checkout and approval status before resuming. The Lead Agent handles routine Git integration and return to `main` after explicit merge approval. Publication requires its own approval.
- Inspect Blackwater Bay read-only when relevant to the authorized work. Identify reusable systems from the source rather than assuming reuse is possible.
- Keep documentation accurate and concise. Preserve approved decisions and distinguish proposals, verified evidence and unknowns.

The pending owner aesthetic evaluation of Task 001 remains a distinct acceptance item. The owner may explicitly authorize a scoped world-mechanics phase without declaring final aesthetic acceptance. Any subsequent implementation or release assignment requires separate authorization.

## 7. Continuing handoff record

At a meaningful task boundary or session transfer, update this section from actual project state. Do not invent commits, test results or progress. TASK.md remains the authoritative task and acceptance record; link to evidence rather than duplicating it.

| Field | Current value |
|---|---|
| Prior task / authorization | Expand north/west, road/path clearance, distinct buildings and equipment. Status to reconcile. See TASK. |
| Task outcome | All 55 buildings across 15 types have footprints. Brave confirmed stops and retreats at five objects, including the starting tractor, and matched all three baseline views. [Building contact evidence](evidence/building-contact/verified/) |
| Files changed / deliverables | Shared object types in `map-objects.js`, used by `battlefield.js`, `game.js`, and `index.html`. The browser harness adds a focused visual comparison. |
| Launch and reproduce | Open `index.html`. Run `node tools/verify-browser.mjs --map-visual` to compare the current render against the saved baseline. |
| Verified results / evidence paths | Three byte-identical desktop screenshots, 13,259 matching object placements, normal keyboard driving, and zero page errors. [Baseline](evidence/map-visual/baseline/) · [Verified results](evidence/map-visual/verified/) |
| Known limitations | Vehicle switching and the shared depth rules are in the local build. Civilian ownership consequences, fuel delivery, and field maintenance remain design decisions. Physical handset review, mud, crop drag, and fence damage remain open. |
| Material owner decisions needed | Task 001 aesthetic acceptance. |
| Starting barn damage | Desktop Brave verified accumulated damage, two ignition outcomes with controlled randomness, animation, burnout, breach traversal, and the final ruin. [Evidence](evidence/barn-damage/) · [Art sources and prompts](art-source/BARN-DAMAGE-PROMPTS.md) |
| Reproduce barn damage | Set `IRON_SALVO_CHROME` to the Brave executable and run `node tools/verify-browser.mjs --barn-damage`. The art packer is `tools/prepare-barn-art.ps1`. |
| Local development server | `start-dev-server.bat` starts `tools/dev-server.cjs` on localhost and opens the game. Requirements, alternate ports and shutdown are in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md). Direct `index.html` launch remains supported. |
| Configuration migration | Phase 1 inventory and architecture proposal are in [docs/CONFIGURATION-MIGRATION-PLAN.md](docs/CONFIGURATION-MIGRATION-PLAN.md). Stop before Phase 2 until the owner explicitly approves, especially the approach to preserving direct `file://` launch. |
| Starting tractor | Shove, wall pinning, rollover variation, and explosion-to-wreck verified. [Design](docs/TRACTOR-INTERACTION.md) · [Evidence](evidence/tractor-interaction/) |
| Localized barn marks | New artwork for four sides and four corners. All eight contacts and accumulated marks passed in Brave, along with the earlier barn damage scenario. [Evidence](evidence/barn-impact-locations/) · [Art source](art-source/BARN-IMPACT-LOCATIONS-PROMPTS.md) |
| Terrain reproduction | Set `IRON_SALVO_CHROME` to the Brave executable. Run `node tools/verify-browser.mjs --terrain-resistance --road-width-tuning` for the current handling and road-width measurements. The task record lists the damage check. |
| Next review | Owner playtest of the local river and bridge build, including the visible river under failed spans, ford detours, and material readability. [Playtest directions](docs/RIVER-PLAYTEST.md) |

When work exists, record reproducible build/run/test commands, exact evidence locations, failed checks, remaining work and relevant uncommitted changes. Do not mark aesthetic acceptance as verified on the owner's behalf. Do not automatically start another milestone or publish changes.

## Historical ammunition assignment handoff (2026-12-22)

Working branch: `feature/ammunition-logistics`; start commit: `2fc104255855a021c8a5ea10841bf8c829b6ac42`. New ammunition implementation is in `js/ammunition-logistics.js`, configuration under `config/ammunition/`, weapon/vehicle definitions, `js/entity-configuration.js`, `js/vehicle-fleet.js`, and `js/game.js`. Reproduce the focused test with `node --test tools/ammunition-logistics.test.mjs tools/configuration-loader.test.mjs`, browser checks with `node tools/verify-browser.mjs --ammunition`, and offline packaging with `node tools/configuration-pwa-check.mjs --all-entities`. These passed. The existing `tools/entity-configuration.test.mjs` fails before its new ammunition assertions because the working-tree global fuel multiplier is 20 while that test expects 10; this fuel change predates the ammunition assignment and was preserved. The repository still contains pre-existing uncommitted fuel work and unrelated evidence/workspace outputs. Feature commits: implementation `beaa4c19f0568cfb5d73d0cc51a179823e7970b9`, Armory map/regression `60bd2a08ce8df9a0d4b58dd56e8a938f3d6f9ee1`, and resupply hardening `4e1e429e158d0a7969d87e1337cc56d80d00af64` (plus menu expectation `af3f50b004432ecd3c6562af3b0953664761f55e`). They exclude the pre-existing fuel edits. Documentation updates remain unstaged because the same files already contain pre-existing fuel work. `node tools/verify-browser.mjs --fuel-depot` now expects the ammunition action and reaches the known 320×640 fuel-dashboard/tow-control overlap assertion. No changes were made to `main` or pushed.
