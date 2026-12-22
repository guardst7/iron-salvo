
# Iron Salvo — Git Publish CLI

## Owner-authorized assignment — Reusable agent swarming standard

Create `docs/AGENT_SWARM_STANDARD.md` and integrate it into `AGENTS.md`. Define the requested project, coordinator, implementation, mandatory design compliance, QA, independent acceptance, and specialist roles; supervision checkpoints; independent evidence and status distinctions; coordination and conflict handling; proportionate Git recoverability; execution discipline; and a reusable invocation example. Keep this documentation-only: do not modify executable code, configuration, gameplay, assets, or deployment workflows. Preserve existing governance and do not merge or push.

**Status:** COMPLETE. Created the standard and added its conditional consultation reference in `AGENTS.md`. The relative Markdown link resolves to the created document. No executable files were changed.

## Owner-authorized assignment — Supervised swarm Git lifecycle

Extend the [swarm standard](docs/AGENT_SWARM_STANDARD.md) and update its references in AGENTS.md and, where needed, HANDOFF.md. Preserve the approved roles and governance. This assignment covers documentation only and authorizes no swarm, new branch, commit, push, recovery operation, or game or deployment change. Keep the normal checkout on `main`.

Acceptance requires pre-development integration and rollback planning, end-to-end Lead Agent ownership, design compliance and independent integrated verification, owner gameplay testing for substantial gameplay and interface swarms, distinct development, merge and publication gates, a preferred dedicated merge commit, demonstrated rollback, return to `main`, final reconciliation, proportionate handling of routine tasks, reusable templates, and valid references.

**Outcome — SUCCESS.** Reviewed the revised standard and its four templates against the acceptance criteria. Diff inspection and relative link checks verified that the changes cover only the four authorized Markdown files. The checkout stayed on `main` at `79496bb0e9867c2996a45e3738b2550ebed3b0e3`. The documentation changes are uncommitted. No swarm, branch creation, recovery operation, or publication was performed.

## Owner-authorized assignment — Final refinements to the agent swarm standard

Update the [supervised swarm standard](docs/AGENT_SWARM_STANDARD.md) to protect staged, unstaged and untracked owner work during checkout reconciliation, preserve the exact owner-approved candidate, handle failed post-merge verification, plan reintroduction after a reverted merge, and compare protected configuration values before and after integration.

Preserve the existing roles, authorization gates, integration lifecycle, recovery requirements and references in AGENTS.md and HANDOFF.md. Verify internal consistency and that only the standard and this task record changed. Remain on local `main` without creating branches, swarming, performing recovery operations, committing or pushing.

**Outcome — SUCCESS.** Reviewed all five refinements for consistency with the existing roles, authorization gates, integration and rollback procedures. Verified the existing references, local `main` at `79496bb0e9867c2996a45e3738b2550ebed3b0e3`, the unchanged Git index and file hashes outside the two authorized documents, including executable files and gameplay settings. No swarm, branch creation, recovery operation, commit or push occurred.

## Owner-authorized follow-up — Disable Fog of War on mobile

Automatically disable Fog of War for mobile layouts, save the off preference, and reflect the disabled state in Settings. Desktop keeps the existing user preference.

**PARTIAL.** Browser startup and gameplay verification passed with the existing debug-menu harness. Mobile emulation for the Fog of War setting and desktop preference persistence remain unverified.

## Owner-authorized follow-up — Collapsible icon menu

Implement the approved two-state mockup. Show Map (folded map and pin), Vehicles (side-view car), Settings (gear), and Fuel (pump with dropdown arrow) as ivory icons on dark olive controls. The right-edge chevron slides the row away and remains available to restore it. Verify both states and existing actions on desktop and emulated portrait and landscape mobile layouts. Visual approval remains with the owner.

**PARTIAL — visual approval pending.** Chromium mouse and emulated touch checks opened the three dialogs and Fuel dropdown, collapsed the menu with Fuel open, confirmed the row was inert and offscreen, and restored it. Tested at 1280×720, 390×844, 844×390 and 320×640, including rotation while collapsed. [Gameplay captures](evidence/icon-menu/).

## Owner-authorized follow-up — Debug menu under Settings

Expose the existing Developer Debug Menu through Settings on desktop and mobile. This supersedes the earlier hidden-only access requirement. Keep the U, I, O shortcut and existing debug actions. Verify both entry points and closing back to gameplay.

**SUCCESS.** Chromium opened all three existing menu sections as options via Settings on 1280×720 desktop and emulated 390×844 portrait and 844×390 landscape screens. Close returned to gameplay and U, I, O also opened the menu. [Browser captures](evidence/settings-debug/).

## Owner-authorized follow-up — Fuel depot pipes

Connect both River Farms storage tanks to the pump with weathered overhead pipe artwork. Inspect the joins and readability in game at gameplay scale. This is a visual change only.

**SUCCESS — Owner approved the in-game appearance.** The game draws the pipe assembly beneath the equipment at gameplay resolution. Inspected [desktop](evidence/fuel-pipes/depot.png) and [portrait](evidence/fuel-pipes/portrait.png) Chromium captures. All three ends meet the equipment. Default launch placed the tank at the depot (−3040, 2550).

## Owner-authorized follow-up — Default fuel depot spawn

Set the default River Farms new-game spawn at the fuel depot bay. Preserve explicit `?spawn=field-post` and other map-specific spawn options.

**Status:** Implemented in `js/game.js`. The default uses the map's fuel depot bay when present. Explicit Field Repair Post selection remains available.

## Deployment checks for future Git CLI guidance

When the owner next asks for Git CLI commands after a push, include `gh run list --limit 5` and `gh run view <run-id>` to check the Pages deployment. GitHub CLI is installed through `winget install --id GitHub.cli`; if the current PowerShell session cannot find `gh`, reopen PowerShell or invoke `& "$env:ProgramFiles\GitHub CLI\gh.exe"`. A successful workflow run confirms deployment workflow completion. Live visual inspection may require browser access, which was denied for the open Brave window during the damage-indicator deployment check. Do not claim live appearance was verified unless it was inspected.

## Owner-authorized follow-up — Vehicle damage indicator

Implement the approved crashed-car mockup beneath the fuel gauges. Show the active vehicle's remaining integrity proportionally in a thin, unlabeled green, yellow, orange or red bar. At zero the vehicle must be undrivable, the track empty and only the icon blinking red. Preserve both fuel layouts and touch clearance. Verify live values, switching vehicles, disabled behavior and desktop and mobile presentation. Final visual approval remains with the owner.

**Outcome — PARTIAL pending owner visual approval.** Implemented using existing vehicle integrity. Display thresholds are 70% for yellow, 40% for orange and 15% for red. `node tools/verify-browser.mjs --damage-dashboard` verified fill and color, both fuel layouts, vehicle switching, and a shell hit that disabled the tank. During a full icon blink the bar stayed empty and the vehicle stayed at (−2905, 1260) with forward input. Inspected desktop and emulated portrait and landscape [screenshots and measurements](evidence/damage-dashboard/), including recovery on a 568 × 320 viewport. Physical phone behavior is unverified.

## Owner-authorized follow-up — Fuel gauge repair

Repair the live fuel indication and improve legibility while reducing the dashboard footprint on desktop and mobile. Preserve the responsive dashboard requirements below, fuel mechanics and controls. Verify rendered gauge positions against live levels, low, empty and unavailable states, and inspect desktop and mobile layouts. Limit changes to this repair and its verification.

**Outcome — PARTIAL pending owner visual approval.** `node tools/verify-browser.mjs --fuel-dashboard` passed. Chromium verified needle pivots, angles and fill against engine and auxiliary fuel through consumption, low fuel, dumping and self-refueling. Inspected [in-game captures and measurements](evidence/menu-cleanup/fuel-dashboard/) on desktop and emulated portrait and landscape screens. Physical phones were not tested.

## Owner-authorized follow-up — Responsive graphic fuel dashboard

**Authorization:** The owner requested replacing the mobile-hidden text readout with a graphic dashboard displaying vehicle fuel gauges, positioned between the on-screen controls and adapted across window aspect ratios. Use actual game state; concept images are not implementation evidence.

**Scope and acceptance:** Implement a compact in-game dashboard with graphical engine and auxiliary gauges driven by live fuel levels and low/empty indications. Keep visual captions clear of the dials; omit numeric capacity and `N/A` captions. Show the dashboard between touch controls on mobile, adapting narrow layouts to prevent overlap; show it in a suitable desktop corner on computer layouts. An absent auxiliary tank must be visually unavailable and described accessibly. Preserve existing fuel mechanics and touch controls. Verify real fuel values and layout at portrait, landscape, narrow, standard desktop, and ultrawide viewport dimensions.

**Status:** Implemented and verified. The compact lower-right dashboard uses two smaller dials; the `90/90 gal` and `N/A` captions were removed, while screen-reader labels retain live fuel amounts. Engine and auxiliary full/low states and unavailable auxiliary state were checked against live vehicle data. `node --check js/game.js`, `node --check tools/verify-browser.mjs`, and `node tools/verify-browser.mjs --fuel-dashboard` passed. Browser checks covered desktop 1280×720, 1280×960, 2560×1080, mobile portrait 390×844 and 320×568, and landscape 844×390; dashboard visibility and touch-control clearance passed. [Screenshots and browser measurements](evidence/menu-cleanup/fuel-dashboard/).

## Previous task — Git Publish CLI

## Owner-authorized follow-up — Move fuel gauge to bottom-right

**Authorization:** The owner requested moving the active vehicle fuel gauge shown in the attached screenshot to the window's bottom-most right corner.

**Scope and acceptance:** Anchor the gauge to the viewport's lower-right edge, respecting safe-area insets. Preserve its text and low/empty states on desktop. Hide it on mobile layouts without moving or covering touch controls. Verify desktop visibility and hidden portrait/landscape mobile layouts.

**Status:** Superseded by the responsive graphic fuel dashboard above. The desktop lower-right placement informed that implementation; mobile now displays compact gauges between touch controls.

## Previous task — Git Publish CLI

## Owner-authorized follow-up — Move camera selector into Settings

**Authorization:** The owner requested a small first step in reducing always-visible HUD controls: put the existing camera selector under the Settings menu item.

**Scope and acceptance:** Remove the camera selector from the always-visible HUD and place the same selector in the Settings dialog. Preserve both camera modes and state behavior; verify it can be changed with pointer/touch on desktop and mobile layouts. Do not change other menu controls in this iteration.

**Status:** Implemented and verified. Moved the existing North-up / Hull-heading-up selector from the always-visible HUD into Settings. `node tools/verify-browser.mjs --settings-camera` passed: the selector is inside the Settings dialog, absent from the HUD, and both modes remain selectable with the chosen view reflected in the game camera. Desktop mouse and emulated mobile touch checks passed. No other menu controls changed. Screenshots and measurements: [camera selector evidence](evidence/menu-cleanup/camera-selector/).

## Previous task — Git Publish CLI

## Objective

Create a reusable PowerShell CLI for explicitly staging selected repository paths (or all working changes with an explicit switch), committing with a supplied message, and pushing the current branch to a named remote.

## Scope and acceptance

Create `tools/git-publish.ps1` and concise usage documentation. Require either explicit paths or `-All`, require a commit message, refuse a dirty staging index, require a named current branch and existing remote, use ordinary non-force push, and stop on command failure. Do not run the CLI, commit, or push as part of this assignment.

**Status:** COMPLETE.\n\nImplemented `tools/git-publish.ps1` and documented use in `docs/GIT-WORKFLOW.md`. PowerShell parser validation passed. The script was not invoked; no changes were staged, committed, or pushed.

---
# Iron Salvo — Fuel and Logistics System

## Owner-authorized follow-up — Configurable fuel consumption multipliers

**Authorization:** Owner instruction in the pasted assignment (2026-12-22) authorizes the global and per-vehicle fuel consumption multipliers, superseding the prior exclusion of multipliers only.

**Scope and acceptance:** Add validated, human-editable global `config/gameplay/tuning.json` and per-vehicle multiplier values to every motorized vehicle tuning file. Preserve the existing distance, terrain MPG, movement, fuel storage and logistics model. Apply global × vehicle multiplier exactly once to accepted powered forward/reverse travel. Verify positive finite numeric validation, multiplier relationships, vehicle isolation, terrain behavior, actual browser driving, exhausted fuel behavior, refueling, and deployment/offline configuration inclusion. Update DESIGN, HANDOFF, CONFIGURATION and FUEL-AND-LOGISTICS documentation. No balancing of individual vehicles.

**Status:** PARTIAL. Global and per-vehicle settings, strict validation and centralized consumption are implemented. Loader tests, entity runtime smoke and the offline PWA check passed; the PWA check fetched all 107 JSON files offline. The full fuel-depot browser scenario stopped at an existing dashboard/tow-control overlap assertion on the 320×640 layout (`fuel y=188–189`, tow y=149–189), before its fuel consumption scenarios. Direct forward/reverse gameplay multiplier measurements and the requested refueling/switching regression are therefore unverified.

**Authorization:** The owner explicitly authorized the fuel and logistics implementation described in the pasted assignment on 2026-12-20, superseding the mobile bridgelaying tank assignment as the current task. Preserve that previous assignment and its implementation history below as historical work; this authorization does not resolve any open acceptance items or authorize unrelated design changes.

**Current status:** Implementation and automated acceptance verification are complete. Physical mobile handset performance remains unverified; owner playtesting directions and evidence are in [Fuel and Logistics](docs/FUEL-AND-LOGISTICS.md).

**Approved measurement standard:** 6.2 world units per foot; US gallons, feet, miles, MPG and GPM for human-adjustable parameters. Preserve internal world units, existing dimensions, artwork, movement speeds, physics and map scale. Medical Jeep is only the reference for a separate future speed tuning assignment.

**Authorized scope:** Add configured engine capacity and paved-road/unpaved-road/off-road MPG for every motorized vehicle in its existing `tuning.json`; add auxiliary capacity, auxiliary refill permission, transfer rate and reach; consume fuel by actual powered forward/reverse distance using terrain contact sampling (paved road, unpaved road including firm dirt/yard, off-road including grass/fields/mud/swamp/shallow fords); exhaust powered mobility at zero without affecting collision, towing, winching, refueling, weapons or destruction. Add universal auxiliary fuel capability and deliberate self/vehicle/depot transfers, respecting configured rate/reach, stationary state, permission and conservation. Add engine/auxiliary gauges with low/empty feedback and connected hose feedback for dedicated fuel trucks. Build a firm-ground, road-accessible, pass-through depot immediately south of the Field Repair Post, with marked bay, top-down storage tanks and dispensing equipment, maneuvering clearance and fuel truck parking; relocate the mud proving ground while preserving its functionality. Preserve quantities across vehicle switching, camera changes, terrain chunk changes, driving and recovery using existing persistence only. Update docs and give playtest directions.

**Acceptance criteria:** (1) Every motorized vehicle has appropriate configurable fuel values; full-to-empty, configured MPG, forward/reverse consumption, zero stationary/towed/winched consumption, exhaustion and restored mobility verified; gauges accurate. (2) Paved, unpaved and off-road classification, transitions, frame-rate and camera independence verified; use controlled test surfaces if production map lacks paved roads. (3) Zero-capacity vehicles cannot dispense; positive-capacity vehicles can; self engine refill, vehicle engine refill, permitted/prohibited auxiliary transfer, reach/rate/interruption/conservation/capacity constraints verified. (4) Depot location/access and actual top-down infrastructure verified; largest vehicles enter, maneuver, refuel and exit; engine and auxiliary service, fuel truck replenishment/field refueling and configured Jeep auxiliary receipt verified. (5) Regress movement/steering, terrain, collision/destruction, water, mud/bogging, towing/winching, switching, cameras, desktop/mobile and offline/PWA; repeat mud proving ground checks. Supply measurable results, before/after base views, gameplay-scale depot views and playtest instructions.

**Explicit exclusions:** Idle use, ignition controls, multipliers or detailed engine efficiency; separate fuel types, leaks/fuel fires, fuel weight, dynamic inventories, engine siphoning, finite depot supply/resupply, AI convoys, advanced quantity selection, unattended refueling, vehicle resizing, speed recalibration or unrelated gameplay/UI redesign.

**Execution phases:** 1) Reuse completed source inspection and confirm integration points. 2) Implement engine fuel configuration, consumption, exhaustion and gauges. 3) Implement auxiliary storage and transfers. 4) Build depot and relocate mud proving ground. 5) Integration/regression verification. 6) Update docs and playtest instructions. Verify each phase before dependent work. On a substantive roadblock or design deviation, stop affected work and obtain owner approval.

## Owner-authorized follow-up — Fuel menu

**Authorization:** On 2026-12-20, the owner requested a single Fuel button beside Map, Vehicles and Settings, opening a dropdown of the existing fuel actions.

**Scope and acceptance:** Replace the always-visible fuel action row with an accessible Fuel menu in the existing HUD. Preserve the existing fuel actions. Owner follow-up specifies that vehicle transfers start with one click, then run at the configured game-paced rate with a visible progress bar until full or stopped; a 90-gallon engine tank should fill in about 39 seconds. The active transfer can be cancelled with its button or Escape and stops if fueling eligibility is lost. Other actions close the menu after use. Keep the dropdown within desktop and mobile viewports and provide touch-sized action buttons. Do not redesign other HUD controls.

**Status:** Complete. Desktop mouse, Escape and outside dismissal, portrait and landscape touch opening/action, viewport containment, and 44-pixel mobile action targets passed in `node tools/verify-browser.mjs --fuel-depot`. Transfer options name the receiver tank, the menu explains that source is the active vehicle's auxiliary tank, and the gauge names the controlled vehicle. Runtime verification switched to the staged fuel truck, verified that one click fills the 90-gallon tank in about 39 seconds at the configured game-paced rate, and confirmed auxiliary transfer is unavailable for the tank. The recovery controls were moved below the fuel gauge: at the reported 332×189 viewport, the gauge spans y=108–141 and tow controls y=149–189, with no overlap. `node tools/configuration-pwa-check.mjs` passed with the updated markup and styles.

## Owner-authorized follow-up — Engine fuel dump test control

**Authorization:** On 2026-12-20, the owner requested a Fuel menu button to empty the active vehicle's main tank for rapid refueling tests.

**Scope and acceptance:** Add **Dump engine fuel** to the Fuel menu. Activating it sets only the current vehicle's engine fuel to zero, immediately removes powered mobility, preserves auxiliary fuel, and disables the action while already empty. It does not spill fuel, add fire behavior, or affect any other vehicle.

**Status:** Complete. Runtime testing verified the active engine tank reaches 0 gallons, powered speed becomes 0, auxiliary and another vehicle's engine fuel remain unchanged, the button disables while empty, and depot refueling restores fuel.

## Owner-authorized follow-up — Auxiliary fuel dump test control

**Authorization:** The owner requested **Dump auxiliary fuel** to speed up auxiliary transfer testing.

**Scope and acceptance:** Add a Fuel menu action that instantly sets only the active vehicle's auxiliary fuel to zero. Preserve its engine fuel and every other vehicle's fuel. Disable the action when the auxiliary tank is already empty.

**Status:** Implemented and browser-verified: the active tank reaches zero, engine fuel stays at zero from the preceding engine-dump test, another vehicle's auxiliary fuel remains unchanged, and the button disables when empty.

## Owner-authorized follow-up — Extend the Field Repair Post south wall

**Authorization:** The owner requested moving the base's south wall down to enclose the fuel depot.

**Scope and acceptance:** Extend the existing perimeter around the depot and firm-ground approach while retaining a usable automatic south gate. Keep recovery practice rigs outside the extended perimeter. Verify depot access through the gate and regression-test existing vehicle switching, towing, and recovery routes.

**Status:** Implemented and focused checks passed. The south wall is at y=2,900; the automatic gate hinge is at the west jamb and its closed collision spans the opening centered on the depot bay approach. Practice rigs remain outside the extended wall. `node tools/verify-browser.mjs --fuel-depot` passed, including the north-up overview capture. `node tools/verify-browser.mjs --loaded-tow` passed the south-gate crossing with the loaded tank following. The broader `--repair-post` run did not complete: it timed out at the existing north/west checkpoint departure before reaching the south-gate portion, so that whole-map regression remains unverified.

## Owner-authorized follow-up — Gate the east road crossing

**Authorization:** The owner marked the east perimeter where the dirt road crosses and requested a gate at that location.

**Scope and acceptance:** Open the east wall only across the dirt-road crossing and add an automatic gate whose closed collision spans the road. Verify wall continuity on both sides, a vehicle-triggered opening and closing while crossing in both directions, and capture the gameplay view.

**Status:** Implemented and browser-verified. The east wall opening follows the dirt-road width; `node tools/verify-browser.mjs --east-road-gate` confirmed the closed collision spans three points across the road, wall collision remains on both sides, and a driven tank caused the gate to open and close in both directions. Gameplay captures are in [east-road-gate evidence](evidence/field-repair-post/east-road-gate/).

## Owner-authorized follow-up — Match fuel depot bay marking

**Authorization:** The owner requested that the fuel depot square and label look like the existing service bay marking.

**Scope and acceptance:** Match the service bay's visible outline proportions, stroke, dash pattern, color and in-square label typography/placement. Preserve the fuel depot's existing functional bay bounds. Verify the actual in-game rendering.

**Status:** Implemented and visually verified. The in-game fuel depot marker now uses the service bay's 152×140 outline, 3-pixel stroke, `[13, 8]` dash, matching gold colors, and 10-pixel system font label inside the lower edge. The gameplay-scale capture is [fuel-depot-gameplay.png](evidence/fuel-logistics/fuel-depot-gameplay.png). The functional bay remains 180×180 world units. `node tools/verify-browser.mjs --fuel-depot` passed.

## Owner-authorized follow-up — Place guard shacks beside the two new gates

**Authorization:** The owner approved adding guard shacks based on the latest two-panel reference mockup and the existing north-gate shack.

**Scope and acceptance:** Add exactly one guard shack beside the east-road gate and one beside the south depot gate. Follow the reference placement: tuck each shack close to the inside face of the sandbag fence, just off the roadway and clear of the gate opening. Preserve the existing north-gate shack. Verify the actual placement and driven crossings.

**Status:** Implemented and verified. The east-road shack is at `x=-2780, y=2070`, with a 50-world-unit center-to-wall offset and clear of the road; the depot-gate shack is at `x=-3225, y=2855`, 45 units north of the south fence and outside the gate lane. `node tools/verify-browser.mjs --east-road-gate` and `node tools/verify-browser.mjs --loaded-tow` passed with the updated placements. The refreshed screenshots show the actual game layout: [east gate](evidence/field-repair-post/east-road-gate/east-road-gate-closed.png) and [south depot gate](evidence/loaded-tow/loaded-gate.png).

## Owner-authorized follow-up — Remove shack beside service bay

**Authorization:** The owner identified the guard shack immediately west of the service bay square and requested its removal.

**Scope and acceptance:** Remove only the service-bay-side shack and its roster listing. Preserve the existing north-gate shack and both new gate shacks. Verify the service-bay approach and gate crossings remain functional.

**Status:** Implemented and verified. Removed the shack west of the service bay and removed its allied-structure roster entry. The north-gate and two new gate shacks remain. `node tools/verify-browser.mjs --loaded-tow` passed the south-gate crossing and service-bay approach after removal; the refreshed [service-bay screenshot](evidence/loaded-tow/service-bay-portrait.png) shows the square clear.

## Owner-authorized follow-up — Add a large dark-green tent beside service bay

**Authorization:** The owner requested a large tent beside the service bay, dark green like the medical tent, without its red cross.

**Scope and acceptance:** Add an original true-overhead large-tent asset with transparent surroundings, matching dark olive canvas and no medical insignia. Place it beside the service bay where the removed shack stood, preserving the service square and approach. Verify configuration, runtime loading and gameplay-scale appearance.

**Status:** Implemented and verified. Added the original `field-large-tent` artwork and canvas-damage building type, placed at `x=-3325, y=2000`, with a 36-world-unit gap to the service-bay square. No cross or other insignia appears. `node tools/entity-configuration.test.mjs` passed (1/1), and `node tools/verify-browser.mjs --loaded-tow` passed through gate, approach and service checks. The large tent is visible beside the square in [service-bay-portrait.png](evidence/loaded-tow/service-bay-portrait.png).

## Owner-authorized follow-up — Add a second rotated large tent beside fuel depot

**Authorization:** The owner marked the open ground west of the fuel-depot tanks and clarified that a new matching tent should be added there, while the existing service-bay tent stays in place. The owner also clarified that fully top-down artwork may be rotated on the map; the validator's building-rotation lock was an unapproved assumption and must be removed.

**Scope and acceptance:** Remove the validator-wide restriction on building rotation. Add a second instance of the existing large-tent type in the circled clear patch west of the storage tanks, rotate it 90 degrees so its long axis runs east-west, and preserve the original service-bay tent. Keep clearance from the perimeter, tanks, pump, and vehicle routes. Verify both placements and gameplay-scale appearance.

**Status:** Implemented and verified. The original tent remains at the service bay; matching depot tents are at `x=-3410, y=2550` and `x=-3410, y=2675`, rotated 90 degrees so their long axes run east-west in the marked clearing. Their rotated collision footprints fit between the west perimeter and fuel-storage tanks. Removed the validator-wide building-rotation lock as owner-directed. Entity configuration and fuel-depot geometry/placement checks passed; `--loaded-tow` passed with the service-bay tent retained. See [fuel depot gameplay view](evidence/fuel-logistics/fuel-depot-gameplay.png) and [service-bay gameplay view](evidence/loaded-tow/service-bay-portrait.png).

## Owner-authorized follow-up — Add a second depot tent south of the first

**Authorization:** The owner marked a second location immediately south of the newly placed depot tent and requested one more tent there.

**Scope and acceptance:** Add exactly one further instance of the same large-tent type directly south of the first depot tent, keeping the same 90-degree rotation. Preserve the service-bay and first depot tents, leave the pump/tanks and vehicle routes clear, and verify the actual game view.

**Status:** Implemented and verified. Added `fuel-depot-large-tent-south` at `x=-3410, y=2675`, rotated 90 degrees, just south of the first depot tent. The fuel-depot runtime check confirmed all three tent instances, both depot collision footprints clear of each other and nearby storage/wall geometry, and captured the updated gameplay view. `node tools/verify-browser.mjs --fuel-depot` passed. [Fuel depot screenshot](evidence/fuel-logistics/fuel-depot-gameplay.png)

## Owner-authorized follow-up — Align the depot tents

**Authorization:** The owner marked the north depot tent and requested moving it left to align with the south tent.

**Scope and acceptance:** Move only the north depot tent so its center x-coordinate aligns with the south depot tent. Preserve both y-coordinates, their 90-degree rotations, the service-bay tent, and all clearances. Verify placement and gameplay appearance.

**Status:** Implemented and verified. Moved the north depot tent west from `x=-3380` to `x=-3410`, aligning its center with the southern tent while preserving both y-coordinates and 90-degree rotations. The fuel-depot browser check confirmed placement and clearance and refreshed [fuel-depot-gameplay.png](evidence/fuel-logistics/fuel-depot-gameplay.png).

## Owner-authorized follow-up — Hidden spawn picker

**Authorization:** The owner requested a three-key sequence that does not interfere with WASD movement and authorized it to ship in deployed builds because the picker remains hidden until entered. The owner confirmed lowercase presentation is preferred.

**Scope and acceptance:** In local, hosted, and installed builds, accept the lowercase keyboard sequence j, k, l to reveal a dropdown for the available River Farms spawn points. Choosing an entry reloads the game at that spawn. Keep the picker hidden until the sequence is entered and do not add a mobile touch activation path. Verify sequence activation and spawn selection routes on local and packaged paths.

**Status:** The picker was implemented and verified at the time. It was superseded by the extensible debug menu below at the owner's request; the old reload-based picker is no longer the active interface.

## Owner-authorized follow-up — Repair a driven vehicle in the service bay

**Authorization:** The owner reported that driving a damaged Jeep into the marked service bay does not offer repair and requested the bay repair interaction work like the maintenance truck's player-facing repair action.

**Scope and acceptance:** When any active, damaged, non-burning vehicle is stopped fully inside the marked service bay, show a **Repair vehicle** action. Start the existing timed service with **R**, click, or touch. Show repair progress; restore vehicle integrity and clear collision/glass damage on completion while keeping the player in the same vehicle. Preserve the recovery-rig **Drop off for repair / Board repaired vehicle** flow and maintenance-truck repair behavior. Verify actual damaged Jeep and non-Jeep scenarios, repair completion, outside-bay rejection, and click/touch/keyboard interaction.

**Status:** Implemented and verified. The active Jeep received collision damage, was positioned fully inside the service outline, and showed **Repair vehicle · R**. R started the eight-second service; integrity returned to 65/65 and collision marks cleared while the player remained in the Jeep. A Light Tank also repaired to 118/118: clicking started service, moving beyond the bay boundary interrupted it without changing damage, and touch started and completed the retry. A Jeep position whose footprint crossed the outline did not receive a repair offer. `node tools/verify-browser.mjs --service-bay-repair` passed. Existing tow/drop-off and reboarding passed with `--loaded-tow`; maintenance-truck repair, collision damage and touch regression passed with `--driveable-vehicles --vehicle-service`. The browser test also updates stale overview expectations for the approved 20 building types and exactly the two owner-approved rotated depot tents. Evidence: [runtime results and gameplay screenshots](evidence/field-repair-post/service-bay-repair/).

## Owner-authorized follow-up — Extensible developer debug menu

**Authorization:** The owner requested replacing the secret spawn picker with a generic hidden debug menu. Preserve the lowercase **u, i, o** sequence. The first options are **Teleport location** and **Change vehicle**; future debug options are expected.

**Scope and acceptance:** The sequence opens an accessible debug menu with independently expandable menu items. Teleport location offers the Field Repair Post, service bay, fuel depot, Mud Proving Ground, river fords, and bridge locations. Applying a destination moves the active vehicle immediately without page reload and preserves that vehicle's condition, fuel, and the rest of the run state. **Change vehicle** offers the map's existing vehicles by useful label and changes control to a selected operational vehicle; each map vehicle retains its position, condition, and fuel. **Swap vehicle** offers vehicle types and replaces the currently driven vehicle with the selected type at the current location and heading, without changing the other map vehicles' positions or identities. Keep the normal player roster and gameplay controls unchanged. Organize menu items through a registration/container pattern so future debug items can be added without replacing the menu shell. Verify secret activation, all three dropdown actions, destination and vehicle state, and normal switching/towing regressions.

**Status:** Implemented and verified. The menu retains **Change vehicle** for taking control of a vehicle already on the map and adds **Swap vehicle** for changing the currently driven vehicle's type at its current position and heading. The new selector lists configured vehicle types. A touch runtime check swapped the active red tractor to an Army Jeep at exactly the same coordinates and heading, applied the Jeep's full integrity and engine/auxiliary fuel capacities, and confirmed every other map vehicle kept its type, position, heading, integrity, and engine fuel. The active roster label follows the swapped type. `node --check js/game.js`, `node --check js/vehicle-fleet.js`, and `node --check tools/verify-browser.mjs` passed. Final `node tools/verify-browser.mjs --debug-menu` passed, including teleport state preservation, remote existing-vehicle switching, type swapping, touch interactions, and packaged `/iron-salvo/` menu activation. `--vehicle-roster` and `--loaded-tow` regressions also passed. Evidence: [runtime results and menu screenshots](evidence/debug-menu/). The secret sequence requires a keyboard; menu actions accept touch after opening.

## Historical task: Mobile Bridgelaying Tank

The following task record is preserved verbatim as historical authorization and implementation history. It is superseded as the current task by the fuel and logistics authorization above.

## Objective

Design and implement a driveable, WWII-inspired heavy tracked bridgelaying tank carrying a folding scissors bridge. The vehicle will allow the player to establish temporary crossings for civilian and military vehicles, including at existing fords, destroyed bridges and other physically suitable locations.

Work in the existing local repository:

`C:\Repos\iron-salvo`

GitHub reference: https://github.com/guardst7/iron-salvo

The local checkout is authoritative. Inspect its current state, including any uncommitted changes, before implementation. Do not overwrite newer work based on the GitHub reference.

Read the existing governance documents and relevant design, task, configuration and architecture documentation.

## Development philosophy

Iron Salvo is currently being developed as a realistic, interactive battlefield simulation. Gameplay difficulty, campaign objectives, artificial limitations and balancing restrictions will be designed later by the owner.

Implement the vehicle's capabilities realistically and permissively. Do not introduce artificial gameplay restrictions, arbitrary eligibility rules, resource requirements, cooldowns or balancing mechanics.

An implementation difficulty is not authorization to remove or restrict functionality.

Creative artwork, animation and technical implementation are encouraged. Material gameplay decisions remain with the owner.

## Vehicle concept

Use the historical British Valentine Scissors Bridgelayer as the visual and mechanical inspiration, adapted into a heavier engineering vehicle appropriate for Iron Salvo.

Historical visual reference:

https://collection.nam.ac.uk/detail.php?acc=1975-03-63-24-43

The vehicle is not required to be an exact historical reproduction. Its dimensions and bridge capacity should suit the existing Iron Salvo world.

Provide:

- A detailed, original, true 90-degree overhead tracked vehicle.
- No conventional gun turret.
- Two realistic folding steel bridge sections.
- A visible deployment mechanism.
- Distinct appearances with and without the carried bridge.
- A coherent shadow and layering arrangement.
- Normal vehicle movement, collision, damage, destruction, mud response and river traversal.

The vehicle should be visually consistent with the existing military vehicle fleet.

## Preliminary dimensional analysis

The published repository at commit `e1401990be6c` was reviewed before this assignment.

Observed dimensions:

- Medium tank hull length: 104 world units.
- Medium tank collision width: 61 world units.
- Full river channel width: 157 world units.
- Deep-water channel width: 102 world units.
- Wooden permanent bridge length: 243 world units.
- Steel permanent bridge length: 270 world units.
- Masonry permanent bridge length: 263 world units.
- Permanent bridge widths: 94 world units.

Approximate east-west water crossing distances at the three bridges and three fords range from 157 to 166 units.

Proposed initial dimensions:

- Deployed bridge length: 240 world units.
- Deployed bridge width: 94 world units.
- Two approximately 120-unit folding sections.

Verify these dimensions against the current local implementation and actual river geometry. Do not assume that world units correspond directly to meters.

Do not narrow the river, relocate existing crossings or resize existing vehicles to accommodate the bridgelayer.

If the proposed dimensions prove fundamentally unsuitable, present the measurements and request authorization for the necessary design change.

## Phase 1 — Geometry and architecture verification

Examine the current implementation before making changes.

Relevant systems include, but are not limited to:

- `maps/river-farms.js`
- `js/battlefield.js`
- `js/river-traversal.js`
- `js/bridge-damage.js`
- `js/vehicle-fleet.js`
- `js/vehicle-dynamics.js`
- `js/vehicle-recovery.js`
- `js/vehicle-roster.js`
- `js/exploration.js`
- `js/terrain-chunks.js`
- `js/entity-configuration.js`
- `js/configuration-loader.js`

Determine how a runtime-created bridge can participate in the existing bridge support, projectile collision, damage, rendering and world-state systems.

The reviewed GitHub implementation initializes bridge support frames and bridge damage targets from bridges present at battlefield creation. Confirm whether this remains true in the local checkout.

Provide the minimum necessary extension to support dynamic bridges. Avoid creating an independent bridge engine or an alternative water traversal system.

Use a small, isolated verification scenario to prove that runtime-added and removed bridge support works before investing in the remaining implementation.

Existing artwork may be used for this internal feasibility test, but must not become an inappropriate production placeholder.

## Phase 2 — Artwork and driveable vehicle

Create and integrate the bridgelaying tank.

Follow the existing asset-generation workflow and preserve original artwork sources separately from runtime assets.

Generate appropriate artwork for:

- The tracked hull.
- The bridge sections.
- The bridge deployment mechanism.
- The bridge in transport configuration.
- The vehicle without the bridge.
- Applicable vehicle damage and destruction appearances.

Use modular artwork where practical so deployment can be animated without creating numerous duplicate full-vehicle sprites.

All artwork must maintain strict overhead perspective during continuous vehicle rotation and both camera orientations.

Integrate the vehicle into the existing fleet, vehicle roster, collision physics, mass and horsepower system, damage system, mud system and recovery system.

Stage one driveable Allied bridgelayer at a clear and accessible location near the Field Repair Post.

Verify actual selection, boarding and driving from its authored starting position.

Do not introduce unrelated roster or vehicle-switching changes.

## Phase 3 — Bridge deployment

Provide a clear contextual deployment action accessible by keyboard and touch. Avoid conflicting with existing controls.

The player should be able to drive to a suitable location, position the bridgelayer, activate deployment and watch the bridge unfold and settle into position.

Deployment shall use the vehicle's actual world position, orientation and the bridge's configured dimensions.

The animation must convincingly show the bridge sections unfolding and detaching from the vehicle. Maintain the correct appearance in north-up and hull-heading-up modes.

After deployment:

- The bridge remains at its actual deployed location.
- The bridgelayer can drive away independently.
- The player can switch into other vehicles.
- Other vehicles can drive across the bridge in either direction.
- The bridge remains present when leaving the area and returning.

Use existing water and deck-support mechanics to determine traversal. Do not introduce special immunities to water or vehicle-specific exceptions merely to make portable bridging work.

The portable bridge should accommodate vehicles up to its configured load threshold, including tanks, civilian cars, Jeeps and trucks. The owner subsequently authorized a configurable load-triggered collapse threshold for portable bridges, specifically to test collapse under the 100,000 lb Field Recovery Rig. Store the threshold in the portable bridge's tuning JSON. Set the initial threshold below that rig's configured mass and above the light and medium tank masses, and document it as a game estimate. This supersedes the earlier instruction not to add a bridge weight-limit mechanic. Heavy recovery vehicles may need to use fords or permanent bridges for recovery work.

Allow deployment at physically suitable locations, including:

- Natural fords.
- Destroyed bridge sites where existing geometry permits.
- Otherwise suitable riverbanks.
- Locations away from roads and existing bridges.

Do not require a pre-existing bridge, predefined deployment marker or road connection.

Where an existing destroyed bridge's remnants physically obstruct deployment, preserve those remnants. Do not silently delete or repair the original bridge.

Provide useful feedback explaining genuine geometric obstructions or insufficient span. Do not create arbitrary rejection conditions.

## Phase 4 — Retrieval, damage and destruction

Allow the bridgelayer to approach and retrieve its deployed bridge using a corresponding contextual action.

Animate retrieval and restore the folded transport appearance.

The deployed bridge is an independent world object. Its support, damage, rendering and world state do not depend on the bridgelayer after deployment. Retrieval removes that deployed object from the world and restores the vehicle's carried-bridge configuration; it need not preserve the retrieved bridge's identity or damage state.

Allow the bridgelayer to load a replacement bridge section at the Field Repair Post service bay after deployment or retrieval, using the existing service-bay interaction where practical. The carried bridge is represented by the vehicle's configuration and artwork; do not create a second world bridge until deployment.

Integrate deployed portable bridges with the existing bridge damage and destruction system.

Required behavior:

- Localized damage affects the appropriate bridge section.
- Damaged but structurally intact sections can retain support.
- Failed sections remove their corresponding physical support.
- The river remains visible beneath failed sections.
- Vehicles over failed sections respond through the existing river traversal system.
- Damage and destruction remain consistent when the player leaves the area and returns.
- A fully collapsed portable bridge remains visible as recognizable submerged steel wreckage while losing all traversal support.

Use bridge-appropriate artwork for the steel structure. Do not substitute visually inappropriate building roof damage.

If an unresolved material design decision arises, request owner direction rather than inventing a new rule.

## Configuration requirements

Follow the existing owner-approved per-system, per-entity JSON configuration architecture.

Proposed vehicle location:

`config/vehicles/bridgelayer/`

Use:

- `tuning.json` for meaningful parameters that the owner is likely to adjust.
- `definition.json` for technical definitions, IDs, assets, geometry, pivots, collision footprints and capabilities.

Provide a corresponding configuration for the portable bridge under the existing `config/bridges/` hierarchy, following the current configuration conventions.

Keep bridge dimensions and applicable damage parameters configurable.

Use one authoritative source for every parameter. Do not duplicate configuration values between JSON and JavaScript.

Do not clutter the human tuning files with internal implementation constants or speculative parameters for unimplemented mechanics.

Follow the established pound-based vehicle mass convention and horsepower configuration. Record proposed vehicle values as game estimates rather than claiming exact historical specifications.

Register and validate new configurations using the existing configuration infrastructure.

Preserve the recently established project structure:

- Runtime JavaScript under `js/`.
- Configuration under `config/`.
- Stylesheets under `css/`.
- Battlefield definitions under `maps/`.
- Development and verification scripts under `tools/`.

## Integration requirements

Ensure runtime deployment, retrieval and destruction are reflected consistently in:

- River and bridge support geometry.
- Projectile targets and bridge damage.
- Vehicle movement and recovery.
- Terrain chunk rendering.
- World-state ownership.
- Exploration and fog-of-war remembered scenery.
- Tactical map representation.

Do not allow old cached bridge artwork or obsolete deck-support geometry to remain after retrieval or destruction.

Preserve existing exploration settings and last-observed-world behavior. Do not undertake the deferred general performance optimization work.

Preserve the owner's existing towing decisions. Do not reintroduce separate tow-water restrictions or modify established towing eligibility.

## Phase 5 — Verification

Use the existing local development server and Brave/Chromium verification workflow.

Demonstrate the following through actual gameplay:

1. Select and drive the bridgelayer from its starting location.
2. Deploy the bridge at an existing ford.
3. Drive a civilian sedan or Jeep across a ford it could not normally cross.
4. Drive a medium tank across the portable bridge, then verify that the heavy recovery vehicle triggers collapse at the configured threshold and responds through existing river traversal.
5. Verify a loaded heavy recovery vehicle uses a ford or permanent bridge for recovery work, preserving existing towing behavior.
6. Establish a crossing at a destroyed bridge location where the geometry permits.
7. Deploy at a suitable location without a road or previously authored bridge.
8. Switch vehicles, move away, and return with the deployed bridge still present.
9. Retrieve a deployed bridge, redeploy the carried configuration, and load a replacement bridge at the service bay.
10. Damage and destroy a deployed bridge and verify actual loss of support.
11. Verify that retrieval, deployment and destruction do not leave stale bridge visuals or invisible supporting decks.
12. Exercise keyboard and touch controls, both camera modes and both mobile orientations.
13. Verify that new scripts, artwork and JSON are included in the production package and available through the existing offline PWA mechanism.

Inspect actual gameplay screenshots at normal gameplay scale. Review the transport appearance, deployment animation, deployed bridge, vehicle crossing and retrieved bridge.

Passing automated tests alone does not establish visual acceptance.

Run focused regression checks appropriate to the systems affected, avoiding unnecessarily repeated full-project verification after every small modification.

## Documentation

Update the necessary existing design, task, handoff, configuration and supporting documentation.

Document:

- The actual architecture and implementation.
- Vehicle and bridge configuration meanings.
- Verified dimensions.
- Controls.
- Starting location.
- Playtest directions.
- Results, evidence and known limitations.

Documentation changes must not introduce new governing rules or reinterpret existing authorized decisions.

Preserve historical task records.

## Scope exclusions

Do not implement:

- Campaign progression or mission objectives.
- Bridge-building economies or resource consumption.
- Ammunition or supply restrictions.
- Enemy AI.
- A general-purpose construction crane.
- Pontoon bridges or modular Bailey bridge construction.
- New balance systems.
- Unrelated vehicle artwork corrections.
- Unrelated architectural redesign.

Those may be considered separately later.

## Execution and completion

Execute the phases in sequence, resolving routine implementation issues autonomously.

If a phase fails a fundamental feasibility or quality requirement, stop dependent work, preserve the evidence and report the blocker.

Before completion, review all newly introduced gameplay-affecting conditions and verify they are consistent with the authorized requirements.

Do not make the new functionality more restrictive than requested simply to simplify implementation.

Deliver a locally playable build with concise playtest instructions and verification evidence. Final visual approval remains with the owner.

Do not commit, push or deploy to GitHub Pages unless separately authorized.
## Implementation progress

**Status: PARTIAL.** Implemented the bridgelayer profile and original overhead artwork; staged the vehicle near the Field Repair Post; added the contextual deployment/retrieval and service-bay reload action; made portable bridges register/unregister with river support and damage targets; added dynamic remembered scenery; and configured the 90,000 lb collapse threshold. Details and local playtest steps: [bridgelayer playtest](docs/BRIDGELAYER-PLAYTEST.md).

**Verified:** Five focused Node tests pass. Chromium verified bridgelayer boarding and movement, deployment, retrieval, redeployment and service-bay reload while the deployed bridge remains. The entity smoke verified portable bridge support for the light tank, collapse for the 100,000 lb recovery rig, three projectile targets after collapse, and cleanup after removal. The entity configuration offline PWA check passed; the production build includes the new vehicle/bridge assets and JSON. Evidence is under `evidence/phase-1/verified/`.

**Still unverified:** Full-fleet gameplay crossings and loaded recovery behavior; use at destroyed bridge sites and arbitrary suitable riverbanks; return after leaving the area; both camera modes and mobile orientations with touch input; physical-device behavior; and final visual approval. The current deployment animation expands the bridge span; a detailed articulated scissor mechanism animation is not yet verified.



---

# Historical task records

# Iron Salvo — Current Task Record

## Organize the stylesheet

**Owner authorization:** Move the existing `style.css` into a CSS folder.

**Scope:** Relocate only the existing stylesheet to `css/style.css`; update the HTML reference, local development server allowlist, production/PWA packaging inventory, and current documentation. Do not change styles or unrelated systems.

**Acceptance:** The stylesheet is served by the development server, included in the production offline build, and loaded in the browser. Existing focused smoke checks pass and no active source expects the stylesheet at the repository root.

**Status:** COMPLETE.

**Implementation and verification:** Moved `style.css` to `css/style.css`, updated `index.html`, made the development server allowlist read linked stylesheets from the HTML, and made the production builder package the referenced stylesheet. Updated the current development guide. Syntax checks passed; the local server returned both the page and stylesheet over HTTP; the production build included the stylesheet in its offline inventory; five focused tests and the browser entity smoke check passed. No CSS rules or gameplay behavior changed.

## Organize runtime JavaScript files

**Owner authorization:** Organize the JavaScript files currently in the repository root; the owner identified a `js/` directory as the likely destination.

**Scope:** Move only root-level runtime `.js` files into `js/`. Keep build scripts in the root, test/development scripts in `tools/`, map scripts in `maps/`, and PWA scripts in `assets/pwa/`. Update runtime script URLs, test references, and current documentation paths as needed. Do not change gameplay logic, configuration values, or unrelated source organization.

**Acceptance:** Root-level runtime `.js` files are moved under `js/`; the browser app loads every script from its new path over the HTTP development server and production build; focused configuration and browser smoke checks pass; no references remain that expect moved runtime scripts at the root.

**Status:** COMPLETE.

**Implementation and verification:** Moved all 18 root-level runtime JavaScript files into `js/` and updated the HTML script URLs, configuration tests and current configuration documentation. Build/test/development scripts remain in `tools/`, and map and PWA scripts remain in their existing folders. `node --test tools/configuration-loader.test.mjs tools/entity-configuration.test.mjs` passed all five tests; `node build-site.cjs _site` packaged the 18 moved scripts; `node tools/verify-browser.mjs --entity-config-smoke` loaded the app through HTTP and passed vehicle, building, bridge, terrain, pushable-object and cannon checks. No gameplay code or values changed.

## Phase 3 expansion — remaining implemented entity configuration

**Owner authorization:** Continue Phase 3 after the light-tank pilot. Migrate remaining implemented, data-driven entities in the owner's per-system/per-entity JSON layout, with separate `tuning.json` and `definition.json` where each kind has applicable values. This covers the existing driveable vehicle profiles, building and tent definitions/damage profiles, bridge material profiles, terrain movement profiles, pushable vehicle/object profiles, and the implemented tank cannon values. Do not create configs for unimplemented systems or empty files.

**Scope boundaries:** Preserve every current value and gameplay behavior. Keep map placements and coordinates, runtime state, engine algorithms/constants, player preferences, camera/input settings, and other unrelated app settings in their current owners. Preserve shared profiles as one authoritative source rather than copying values into each consumer. Use the Phase 0 HTTP server for JSON loads; no generated/duplicate source, deploy, commit, or push.

**Acceptance:** Inventory every relevant existing entity source listed in `docs/CONFIGURATION-MIGRATION-PLAN.md`; migrate each applicable existing value to its per-entity JSON file; validate and load all required files before battlefield/vehicle systems consume them; remove each migrated value from its former authoritative source; verify one-to-one value parity, representative gameplay for vehicles/buildings/bridges/terrain/cannon, and actual production JSON in the offline PWA cache. Report any entities with no meaningful tuning data and leave them with only a definition file rather than empty tuning files.

**Status:** COMPLETE.

**Implementation:** Migrated 13 vehicle profiles, 19 building type definitions and 16 building damage profiles, 3 bridge material profiles, 4 terrain profiles, 2 pushable object profiles, and the implemented tank-cannon values into 99 non-empty JSON files. All required files load and validate before the battlefield and fleet initialize. Migrated static values were removed from their previous authoritative tables; map placements and runtime state remain map/runtime-owned. The browser test harness now launches the local HTTP origin for JSON-backed gameplay.

**Verification:** Five focused Node tests passed. Chromium passed the light-tank movement/ford test; all-entity runtime smoke; vehicle handling, damage and fording; building damage and breach; terrain resistance; bridge damage, fire spread and collapse; and tractor shove, rollover and destruction. The final PWA check confirmed all 99 production JSON files were in the install cache and fetchable with the origin offline; offline launch and release update passed. The browser harness now uses the approved Field Repair Post startup capture, loads JSON through HTTP on every reload, references configured hull geometry, supplies configured projectile fields to synthetic bridge shots, and checks the tractor's actual vehicle burst lifecycle. Evidence: [runtime smoke](evidence/configuration/phase3-gameplay/browser-results.json), [light-tank movement](evidence/configuration/light-tank/browser-results.json), [vehicle suite](evidence/driveable-vehicles/browser-results.json), [building damage](evidence/barn-damage/browser-results.json), [terrain resistance](evidence/farm-trail-rollout/handling-regression/browser-results.json), [bridge damage](evidence/river-farms/bridges/browser-results.json), [tractor interaction](evidence/tractor-interaction/browser-results.json), [current startup capture](evidence/configuration/phase3-startup/desktop-north.png), [offline cache](evidence/configuration/phase3-pwa/browser-results.json).

**Outcome: SUCCESS for this authorized Phase 3 expansion.** No deployment, commit or push was performed.

## Phase 3 — Light tank configuration pilot

**Owner authorization:** Proceed to Phase 3. Use the light tank as the first migration pilot, matching the owner's explicit `config/vehicles/light-tank/` example. Restrict changes to this entity's static configuration and required initialization. Do not migrate other entities or systems, change values/game behavior, alter unrelated controls, or deploy/push.

**Acceptance:** Create `config/vehicles/light-tank/tuning.json` and `definition.json` with only existing, implemented light-tank values; wire them through the Phase 2 loader with validation before the vehicle profile is consumed; remove migrated values from the former authoritative source; verify exact value parity and light-tank selection, movement, wading, and visual/asset identity in the game; verify Pages/PWA includes the real files offline; preserve all unrelated gameplay behavior.

**Owner clarification:** Use the Phase 0 local HTTP server for JSON-configured gameplay; its purpose is to provide `fetch()` from a web origin. The owner accepts the known `file://` limitation for this configuration workflow. Do not add a generated or duplicate configuration path.

**Status:** COMPLETE.

**Outcome: SUCCESS for the light-tank pilot.** Moved the existing light-tank profile values without changing them. The browser loaded both files through the local server, switched into and drove the service-post light tank, and crossed the south meadow ford in wading state. The packaged release cached both production JSON files and served them after network access was disabled. Six focused tests passed; the browser reported no runtime errors. Evidence: [gameplay measurements](evidence/configuration/light-tank/browser-results.json), [loaded vehicle](evidence/configuration/light-tank/light-tank-config-loaded.png), [movement](evidence/configuration/light-tank/light-tank-config-movement.png), [offline packaging](evidence/configuration/light-tank-pwa/browser-results.json). Other vehicle/building/bridge/terrain entities remain unmigrated.

## Phase 2 — Configuration infrastructure

**Owner authorization:** Proceed with Phase 2 using the owner-specified JSON organization: per system/entity, separate `tuning.json` and `definition.json` files as applicable. Implement shared loading and validation, Pages/PWA JSON packaging and focused tests. Do not migrate any existing gameplay parameters or alter gameplay behavior in this phase. Preserve direct `file://` launch and do not choose a compatibility workaround; obtain explicit owner authorization before any later change to that workflow.

**Acceptance:** Configuration loader fetches project-relative JSON, validates it before consumers use it, retains loaded data in memory, and reports missing/invalid configuration without fallback. The Pages build includes JSON in its release hash and the service worker caches it for offline use. Tests cover success, validation failures, request/parse errors and packaged/offline inclusion. Existing game behavior and parameter sources remain unchanged.

**Status:** COMPLETE.

**Outcome: SUCCESS for Phase 2 infrastructure.** The shared loader and Pages/PWA JSON packaging are implemented. All four focused loader tests passed. The Chromium offline check verified a temporary JSON fixture in the installation cache and fetched it with network access disabled; the fixture was removed. No gameplay JSON files or migrations were added, and the existing gameplay parameter sources and direct `file://` workflow were preserved. Evidence: [browser results](evidence/configuration-infrastructure/browser-results.json). Phase 3 remains a separate authorization checkpoint.

## Development server and configuration architecture proposal

**Owner authorization:** Execute Phase 0 (portable local static server and Windows startup batch file) and Phase 1 (code/configuration inventory and architecture proposal). Keep all existing gameplay values and behavior unchanged. Stop at the Phase 1 approval checkpoint; do not build configuration loading infrastructure or migrate entity parameters until the owner approves the proposal.

**Phase 0 acceptance:** Portable Node.js localhost server; root batch launcher supports spaces and opens the app after readiness; understandable prerequisite/port errors; serves app files and JSON with correct MIME types; blocks access outside the application and repository metadata; no-store local responses; direct `file://` launch and Pages/PWA behavior remain intact; document use and verify server, launcher behavior, application response, JSON retrieval, path safety and port conflict.

**Phase 1 acceptance:** Inventory existing parameter sources and consumers, classify tuning vs technical definitions vs engine constants vs runtime state, describe a concise configuration layout/loading/validation/deployment/offline migration proposal, identify risks and a regression baseline. No gameplay change. Present the proposal and stop for owner approval.

**Phase 0 outcome: SUCCESS.** Added a dependency-free Node.js static server and Windows launcher. It binds to `127.0.0.1:4173`, opens the browser after listening, returns uncached app files and JSON with appropriate content types, denies docs/Git metadata/arbitrary root paths and rejects paths resolving outside the repository. The actual batch file started successfully from the checkout and from a temporary directory containing spaces; both returned the app page. The owner’s Brave screenshot at `127.0.0.1:4175` confirms the real game is running through the server. HTTP checks confirmed app/nested script/image delivery, JSON MIME/body, `no-store`, localhost binding, path-denial behavior, and a clear occupied-port error. `node --check tools/dev-server.cjs` passed. Direct `file://` launch and Pages/PWA packaging code were not changed. No gameplay code or values changed for this assignment.

**Phase 1 outcome: COMPLETE.** Mapped current sources to the owner-specified per-system/per-entity JSON organization and its distinct `tuning.json` and `definition.json` file types. Recorded initialization, validation, Pages/PWA, direct-file-launch and regression constraints without selecting an alternate design. See `docs/CONFIGURATION-MIGRATION-PLAN.md` and `docs/CONFIGURATION.md`. No gameplay values were migrated in Phase 1. The owner subsequently authorized Phase 2 above.

## Remove the separate towing water restriction

**Owner direction:** Remove the tow-specific check that prevents a loaded tow from entering unsupported water. Let the player test the tow through fords and other river areas; the recovery vehicle's existing water-depth behavior determines whether it crosses or sinks. Do not add a separate water-capability rule for the towed vehicle.

**Acceptance:** No tow-path water/deck check rejects movement. Keep unrelated tow collision, obstruction, bounds, and hookup checks. Report whether verification was performed.

**Outcome: SUCCESS for owner-tested towing scenarios.** Removed the tow-specific water/deck footprint rejection and its hookup message. The owner confirmed towing across a bridge, towing a vehicle through a ford, and towing a sedan through a ford all work; the sedan crosses according to the tow vehicle's water capability. Deliberately pulling a car into deeper water can produce unusual tow-bar behavior, which the owner accepts for now: detach the bar and winch the car back out. No additional tow-water rules or fixes are authorized by this result. Ordinary collision, bounds and obstruction handling remain active.

## Towing across supported bridges

**Current assignment:** Allow a loaded recovery rig and its tow to cross an intact bridge. Water under a supporting deck must not be treated as open water. Do not add a blanket bridge or water prohibition.

**Acceptance:** Test the loaded pair crossing the intact starting bridge in-game. Check the full footprint of each vehicle against bridge deck support at each planned pose, including turns if applicable. Confirm an unsupported or collapsed section remains impassable. Preserve ordinary collision and obstruction checks.

**Owner-authorized correction:** The owner did not authorize the blanket “water blocks a loaded tow” rule in `docs/FIELD-REPAIR-POST.md`; allow tow travel over a supported bridge.

**Superseded by the owner’s later direction:** The prior implementation allowed intact supported decks but blocked unsupported water and collapsed bridge sections. That separate tow-water rule has now been removed; its earlier bridge test results describe the superseded behavior only. Existing captures remain historical evidence, not verification of current behavior. Ordinary loaded-tow regression evidence is recorded below.

## Vehicle-to-vehicle collision movement

**Current assignment:** Make all driveable vehicle types movable when struck by another vehicle. Use vehicle mass to share collision momentum and engine horsepower to determine continued pushing force. The owner's examples define the expected relationships: a tank pushes a sedan and retains momentum, a sedan does not meaningfully displace a tank, and a sedan can move a pickup truck.

**Acceptance:** Add explicit mass and horsepower values to every driveable vehicle profile. Verify actual in-game position changes over time for tank-to-sedan, sedan-to-tank, and sedan-to-pickup collisions. Confirm lightweight farm tractors and carts retain their existing ability to roll or be pushed. Keep collision footprints, map bounds, towing, and parked-vehicle state coherent. Record direct movement measurements and screenshots.

**Pickup identification:** The open-bed vehicle at the starting farm is authored as `civilian-lorry` and labeled “Civilian cargo truck” in game. The owner identified this as the pickup truck; use `starting-field-lorry` for the sedan-to-pickup check.

**Owner-provided vehicle ranges:** Store vehicle mass in pounds. Use 30,000–100,000 lb for tanks, approximately 1,500 hp for the medium tank, 3,000–6,000 lb and up to 200 hp for sedan/pickup-sized civilian vehicles, and 10,000–30,000 lb for Army trucks. Other profile values remain explicit game estimates within their vehicle class.

**Updated data:** The medium tank is 66,140 lb / 1,500 hp; heavy tracked recovery rig 100,000 lb / 1,500 hp; civilian sedan 3,100 lb / 85 hp; pickup 5,500 lb / 120 hp; Army engineer truck 16,000 lb / 90 hp; fuel truck 24,000 lb / 100 hp; maintenance truck 20,000 lb / 110 hp. Collision reporting now exposes mass in pounds. These are gameplay values based on the owner's ranges, not an independently sourced historical vehicle spec sheet.

**Outcome: PARTIAL pending towing regression.** Browser collision verification passed against the running game with direct position and speed measurements. The 66,140 lb / 1,500 hp tank displaced the 3,100 lb sedan 203 units and retained at least 103.1 speed in the measured run. Against the 100,000 lb / 1,500 hp recovery rig, it moved the rig 17.3 units; against the sedan, it moved the sedan 203 units. The sedan moved the 66,140 lb tank 4.9 units and moved the 5,500 lb / 120 hp pickup 16.4 units. Tank-to-red-tractor and tank-to-farm-cart also moved them 90 and 160.9 units. All 32 placed driveable vehicles reported pound mass and horsepower values; the browser run had no runtime errors. [Browser measurements and captures](evidence/vehicle-collisions/browser-results.json)

The dedicated collision check verifies the tank, sedan, pickup, red tractor, and farm cart. Separate object-rollout checks remain blocked by a stale startup screenshot hash after the approved spawn-area and Field Repair Post changes. Towing was not rechecked in this collision pass.

## Vehicle ballistic damage artwork

**Current assignment:** Replace borrowed building roof damage art on vehicles with original vehicle-specific shell damage. Verify that tank shell hits are obvious on the heavy recovery rig and remain fitted to other vehicle types, including cars.

**Outcome: PARTIAL.** Shell hits now use a large, blackened torn-metal impact decal on military and utility vehicles and a separate painted sheet-metal decal on cars. Both are clamped to the vehicle sprite bounds. Browser verification confirms the heavy recovery rig takes shell damage and renders the new impact art. Renderer coverage checked the selected decal on all 32 placed driveable vehicles. The recovery rig gameplay capture shows clearly enlarged damage after three hits. Final visual acceptance remains with the owner.

- [Civilian sedan after a shell hit](evidence/vehicle-shell-art/civilian-car-shell-hit.png) · [Recovery rig after shell hits](evidence/vehicle-shell-art/three-localized-vehicle-hits.png) · [Recovery rig wreck](evidence/vehicle-shell-art/vehicle-wreck-after-fire.png) · [Browser measurements](evidence/vehicle-shell-art/browser-results.json)
- Original decal sources and prompts: `art-source/vehicle-car-shell-atlas.png`, `art-source/vehicle-armor-hit-atlas.png`, [car hit prompt](art-source/VEHICLE-CAR-SHELL-PROMPT.md), [armor hit prompt](art-source/VEHICLE-ARMOR-SHELL-PROMPT.md), and [vehicle debris prompt](art-source/VEHICLE-SHELL-PROMPT.md). The generated sprites are exported through `tools/prepare-art.ps1`.
- Reproduce with `node tools/verify-browser.mjs --vehicle-shell-art`.

## Vehicle-specific mud traction

**Current assignment:** Tracked tanks should crawl through deep mud under their own power. Wheeled vehicles should respond according to their traction and may bog down. Park a practice truck near the mud hole so the player can still test recovery with either rig.

**Acceptance:** Drive the starting tank through the deep center and out the other side. Bog the practice truck and winch it free with both staged rigs. Check that the same deep mud gives different results for cars, Jeeps, tractors, wheeled recovery vehicles, and tracked vehicles. Keep firm-ground handling and established dry-land towing intact.

**Outcome: SUCCESS in the local build.** Brave measured the tank moving at about 29–31 world units per second in the deep core and driving through to firm ground. The practice truck bogged under both forward and reverse input, and each recovery rig winched it free so it could drive again. The test sampled the different traction profiles in the same core and verified the existing dry-land tow and service flow. [Browser results](evidence/mud-recovery/browser-results.json) · [Tank crossing](evidence/mud-recovery/tracked-tank-crosses-deep-mud.png) · [Truck recovery](evidence/mud-recovery/winch-pulls-practice-truck-from-mud.png)

## River Farms mud recovery playtest

**Current assignment:** Add one mud hole with a slow outer edge and a deeper center where a vehicle can bog down. Put the temporary starting tank and both classes of recovery vehicle on nearby firm ground. Use the existing winch to pull a bogged vehicle out and restore its ability to drive. Keep the Field Repair Post spawn available for normal play and existing verification.

**Owner follow-up:** Enlarge the mud hole and its deep center. Retain a clear firm-ground approach for the staged recovery run.

**Acceptance:** Confirm that the temporary spawn and the parked recovery vehicles have clear approaches. Drive into the mud, measure movement on the soft edge and the loss of drive in the core, then switch to a nearby rig, winch the tank free, and drive it again. Confirm the established dry-land tow behavior still works. [Mud playtest design](docs/TERRAIN.md#mud-recovery-playtest)

**Outcome: SUCCESS in the local build.** The enlarged hole has a wider soft edge and deep center, with the temporary spawn, heavy rig, and light wrecker staged on firm ground to the west. Brave measured slower travel at the edge and no forward or reverse movement in the core. Each rig winched the tank out, attached the bar, towed it onto firm ground, and let the player drive it again. The dry-land loaded tow and service check passed using the normal Field Repair Post spawn. Reproduce with `node tools/verify-browser.mjs --mud-recovery` and `--loaded-tow`. [Mud playtest screenshot](evidence/mud-recovery/mud-practice-spawn.png) · [Browser results](evidence/mud-recovery/browser-results.json)

## Owner decision on performance tuning

Defer performance tuning to the final pass after gameplay development. The owner currently plays with **Require Exploration** and **Fog of War** off. The reported driving jitter and its four-setting comparison remain in the [final performance pass](docs/ROADMAP.md#final-performance-pass).

## Driver navigation and roster handoff

**Current assignment:** Fix the switch from the tank outside the Field Repair Post to the Light Wrecker. Give the driver room to route through the checkpoint. Apply the nearby boarding fallback to roster switches so a missing or interrupted walking route cannot reject an otherwise eligible target. Verify the full checkpoint run and a switch with obstructed approach points.

**Outcome: SUCCESS in the local build.** Brave reproduced the route rejection with the tank staged outside the east wall. With the wider detour search, the driver ran north through the main checkpoint and boarded the Light Wrecker. A separate switch completed with both doors obstructed, and a fixture added during a run triggered a handoff to the destination. The roster suite and static package build passed. [Browser results](evidence/vehicle-roster/browser-results.json) · [Checkpoint run](evidence/vehicle-roster/wrecker-run-through-checkpoint.png)

## River Farms starting roster clearance

**Current assignment:** Check all parked Allied vehicles in the starting River Farms roster, identify any that are unavailable because of their authored placement, and correct those parking positions. Verify that every starting parked Allied vehicle is available for selection and that the corrected vehicles can be boarded and driven.

**Outcome: SUCCESS in the local build.** Brave queried the same transfer eligibility used by the roster for all 18 parked Allied vehicles in a fresh River Farms run. Every vehicle was available with the Medical Jeep clearance fix in place. The browser suite also rechecked boarding and driving the Medical Jeep. The starting-roster audit now runs as part of `node tools/verify-browser.mjs --vehicle-roster`. [Browser results](evidence/vehicle-roster/browser-results.json)

## Medical Jeep parking clearance

**Current assignment:** Identify the collision that marks the Field Repair Post's Medical Jeep as blocked. Correct its starting clearance and verify that it can be selected from the roster, boarded, and driven out of its parking spot.

**Outcome: SUCCESS in the local build.** The Jeep's original collision footprint overlapped the mess tent by about 2 world units. Moving it 16 units west gave it about 14 units of clearance. Brave verified roster eligibility, boarding at the new starting position, and driving about 42 units west out of the spot. [Browser results](evidence/vehicle-roster/browser-results.json)

## App icon artwork

**Current assignment:** Use the owner's supplied tank badge for the browser tab and installed app icons. Preserve the full artwork in the standard exports and keep the gold badge within the safe area of the maskable icon. Verify the built manifest and cached icon assets.

**Outcome: SUCCESS for the local app package.** The supplied artwork is preserved in `art-source/app-icon.png`. The local build provides standard 192 and 512 pixel icons, a 180 pixel Apple touch icon, and a padded 512 pixel maskable icon. Brave decoded all four from the service worker cache, matched their hashes to the source exports, and reported no installability errors. Actual launcher refresh on an already installed app remains unverified. Reproduce with `node tools/verify-browser.mjs --pwa-icons`. [Browser results](evidence/pwa/icons/browser-results.json)

## Larger vehicle locator map

**Current assignment:** Give the roster map more screen space and show a wider area around the selected vehicle. Clicking or tapping it opens the full tactical map with that vehicle marked. Verify returning to the same roster selection, desktop and touch access, and the classic roster fallback.

**Outcome: SUCCESS in the local build.** Brave verified a 449 × 200 CSS-pixel preview on desktop and a full tactical map with the correct pin for an off-screen tank. Portrait touch opened the full map from the disabled-vehicle roster and returned to the selected car. The classic roster and exploration checks passed. [Browser results](evidence/vehicle-roster/browser-results.json) · [Full map](evidence/vehicle-roster/roster-full-map-east-bridge-light-tank.png)

## Nearby vehicle switching with E

**Current assignment:** Remove the clear-side route requirement from the **E** shortcut. An eligible nearby vehicle can be boarded when the driver cannot reach one of its modeled doors. Use a full run when possible, with a short handoff when the route is blocked. Verify switching from a Jeep to a recovery rig with both door points obstructed.

**Outcome: SUCCESS in the local build.** Brave verified the Jeep-to-heavy-rig switch with both door approaches obstructed. The Jeep and rig stayed at their parked positions while control changed. Civilian commandeering via **E** passed in the same run. The separate legacy `--vehicle-boarding` check stops at an outdated spawn-coordinate assertion before exercising boarding. [Current browser results](evidence/vehicle-roster/browser-results.json)

## Vehicle roster identification and preview

**Current assignment:** Give identical vehicles stable, distinct roster names. Show the selected vehicle's existing top-down artwork and a map pin. Highlight the selected vehicle on the battlefield when visible, with a compact roster view for cases where the dialog covers it.

**Acceptance:** Verify distinct names for identical tanks and trucks, a preview and map pin for the selected vehicle, and a battlefield highlight that leaves the camera in place. Check desktop and touch layouts, the existing switch flow, and the classic roster fallback. [Design, plan, and rollback](docs/EXPLORATION-AND-VEHICLE-SWITCHING.md#roster-identification-and-preview)

**Outcome: SUCCESS in the local build.** Brave verified distinct names, painted sprite and map previews, battlefield highlighting without camera movement, and successful transfers in the updated and classic rosters. Portrait and landscape touch checks passed. The exploration browser check and static site build passed. The roster appearance is ready for owner review. [Desktop roster](evidence/vehicle-roster/roster-near.png) · [Battlefield highlight](evidence/vehicle-roster/roster-field-highlight.png)

## Field Repair Post gate access

**Current assignment:** Let the driver use both automatic Field Repair Post entrances during a vehicle switch. A closed boom must open on approach and allow the transfer to continue. Verify an outside-to-inside switch at each gate with the boom initially closed and recheck vehicle and tow access.

**Outcome: SUCCESS in the local build.** Brave verified that both gates started closed, opened for the approaching driver, let him cross before control changed, and closed after boarding. The main gate check covered a switch from roughly 808 world units away to the heavy recovery rig. The Field Repair Post vehicle exit and the loaded tow through the south gate passed. Reproduce with `node tools/verify-browser.mjs --vehicle-roster`, `--repair-post`, and `--loaded-tow`. [Browser results](evidence/vehicle-roster/browser-results.json)

## Visible driver transfer playtest

**Current assignment:** Replace the roster's distance-based time penalty with a visible soldier transfer. Use the destination's position in the current gameplay viewport at confirmation, independently of fog settings. For an on-screen destination, show the driver exit, run a clear route, and board in place. For an off-screen destination, show a short run toward it, then cut to the vehicle and hand over control.

**Acceptance:** Verify both flows using the roster in River Farms, including the soldier's movement and when control changes. Check a route around an obstacle, a change in viewport shape, and the absence of a distance countdown. Preserve eligibility, local civilian commandeering, cancellation, and switching from a wreck. [Transfer plan](docs/EXPLORATION-AND-VEHICLE-SWITCHING.md#transfer-flow)

**Outcome: SUCCESS in the local build.** Brave observed the driver run around a fixture at the Field Repair Post and board the engineer truck. A separate run toward a tank across River Farms remained visible at the source before the camera cut and control changed. Changing the viewport shape or switching the camera to hull-up reclassified the same parked truck. Fog-off play, cancellation, an invalidated target, civilian commandeering, and switching from a wreck passed. The tow practice and loaded-tow checks also passed. The dry-bank departure for a sunk source remains unverified in play. Reproduce with `node tools/verify-browser.mjs --vehicle-roster`. [Measurements](evidence/vehicle-roster/browser-results.json) · [On-screen run](evidence/vehicle-roster/driver-runs-around-obstacle.png) · [Off-screen departure](evidence/vehicle-roster/driver-departs-for-offscreen-vehicle.png)

## Winching an assembled tow train

**Current assignment:** The owner approved using one press of **T** to winch an existing train from its front, then automatically attach the lead rig's tow bar at short range. Reuse the train movement checks so every member moves with its links intact and an obstruction stops the pull at the last valid positions.

**Acceptance:** Use the staged rigs in River Farms to winch a linked pair from beyond tow-bar range. Verify both loads move, the winching rig stays parked, the inner bar survives, and the lead bar attaches without a second input. Block only the tail, verify movement stops with the inner bar still attached, then clear the obstacle and retry. Recheck the existing driven train and single-vehicle winch. [Design and verification plan](docs/TOW-CONNECTIONS.md)

**Outcome: SUCCESS in the local build.** Brave observed about 154 world units of cable at hookup. Both linked loads stopped at the tail obstruction with their relative spacing intact. After the obstacle was cleared, one press of **T** resumed the pull and automatically attached the lead bar. Each load moved about 128 world units in total, and the lead stayed parked. The driven-train and loaded-tow browser checks passed. Reproduce with `node tools/verify-browser.mjs --tow-practice`, `--tow-train`, and `--loaded-tow`. [Measurements](evidence/tow-practice/browser-results.json) · [Winch in action](evidence/tow-practice/train-winching.png)

## Tow train practice vehicles

**Current assignment:** Add several driveable recovery vehicles so the owner can assemble a train in the normal game. Stage them with short-bar gaps outside the south gate and preserve the gate approach and service bay. Verify that the staged vehicles can be switched into, connected, and driven without repositioning them first.

**Outcome: SUCCESS in the local build.** Three named Allied recovery rigs start on a dirt pad just outside the south gate. Brave verified the heavy rig's approach to the gate and bay is clear, both bars attach at the original parking positions, and the three-vehicle train moves under player control. The shared sight and exploration check also passed. Reproduce with `node tools/verify-browser.mjs --tow-practice`. [Results and screenshot](evidence/tow-practice/).

## World-owned tow connections and tow trains

**Current assignment:** Design, plan, and implement persistent tow bars and acyclic tow trains. Verify switching away and returning, a heavy rig pulling a light rig and tank, tail obstruction, and a split that preserves downstream links. Retain individual winching and service. Enemy AI and multiplayer integration remain future work. [Design and verification plan](docs/TOW-CONNECTIONS.md)

**Outcome: SUCCESS for the local slice.** The Brave checks verified preservation of a parked tow while switching, rejection of a loop and a duplicate load, all three vehicles moving forward, reversing and following a bend, and a stop of the entire train when the tank hit a fixture. The south gate stayed open for the tail. Detaching the lead bar left the wrecker and tank connected, and switching back to the wrecker preserved their positions. The single-vehicle winch, folded reverse, and service checks passed again. The static package built locally. Reproduce with `node tools/verify-browser.mjs --tow-train` and `node tools/verify-browser.mjs --loaded-tow`. [Train results](evidence/tow-train/browser-results.json) · [Gate capture](evidence/tow-train/train-through-south-gate.png).

## Heavy loaded tow and post service

**Folded reverse follow-up:** The owner prefers visible jackknifing during reverse turns. Preserve the normal steering input and reverse speed. Allow the pair to continue backing at the folded angle when further folding would make the vehicles overlap.

**Folded reverse verification:** Brave measured 26.7 world units of continued reverse motion while the heavy rig was folded and 32.3 with the light wrecker. The bar stayed attached, reverse speed remained steady, and a physical obstacle still stopped the pair. [In-game capture](evidence/loaded-tow/heavy-reverse-turn.png) · [Results](evidence/loaded-tow/browser-results.json).

**Reverse steering follow-up:** The owner reports that the loaded pair still jackknifes while backing and steering. Verify a sustained reverse turn with the bar attached, the existing reverse speed, and uninterrupted displacement on clear ground. Preserve stops for physical obstructions.

**Reverse steering verification:** Brave held full reverse steering for four seconds starting from angled hookups. The heavy rig traveled 44.5 units and the light wrecker 49.5 units without a stationary sample or loss of the connection. The reverse obstacle test still stopped the pair with the bar attached. [Browser results](evidence/loaded-tow/browser-results.json).

**Reverse towing follow-up:** The attached bar must push the load when the rig backs up, retain the connection and spacing, and stop both vehicles before a real obstruction. Drop-off for repair remains a separate service action.

**Reverse verification:** Brave backed up the heavy rig with a tank and the light wrecker with a running car. The bar maintained its spacing, stayed attached at a rear obstruction, and the gate and service checks passed. [Reverse capture](evidence/loaded-tow/reversing-with-tank.png) · [Results](evidence/loaded-tow/browser-results.json).

**Automatic hookup and longer cable:** The owner approved one-button winching and automatic attachment of the short bar. Increase cable reach for both recovery vehicles and verify the full handoff. Mud and extraction from it remain future work.

**Verification:** Both rigs now have 400 world units of winch cable and attach the 26-unit tow bar automatically. Brave measured a 361.5-unit cable during a stationary pull and verified bar attachment after a single input. The obstacle stop, loaded turning, south gate, and service checks passed. [Results](evidence/loaded-tow/browser-results.json).

**Short bar and winch follow-up:** The owner approved a separate stationary winch step for vehicles beyond short bar range. Verify winch movement and blocking, switching from winch to bar, and a sustained loaded turn at the existing towing speed.

**Short bar and winch verification:** Brave verified both rigs winch vehicles while stationary and the heavy rig stops winching when the load meets an obstacle. Winching stops at 26 world units so the player can connect the bar. Sustained turning, the south gate, and post service passed with the short bar and unchanged towing speed settings. [Winching capture](evidence/loaded-tow/winch-line.png) · [Short bar capture](evidence/loaded-tow/loaded-gate.png) · [Results](evidence/loaded-tow/browser-results.json).

**Handling follow-up:** Give the tow line more room during turns and prevent steering into a jackknife from abruptly stopping the vehicles. Keep the existing speed and acceleration settings. Preserve collision and dry-ground checks.

**Handling verification:** The line can pay out to 64 world units, and steering assistance acts near the cable angle limit without changing speed or acceleration settings. Brave verified continuous movement during a sustained loaded turn, with no abrupt speed reset in the check. The obstacle stop, south gate, and repair checks also passed with the extended line. [Turn and recovery measurements](evidence/loaded-tow/browser-results.json).

**Owner follow-up:** Both recovery vehicles now support towing any unoccupied driveable vehicle whether it runs or is disabled. The previous disabled-only and tank-only hookup restrictions are superseded. Brave verified the heavy rig towing a running tank, the light wrecker towing a running civilian car and a running tank, and the original disabled-tank gate and repair flow. The running car retained its condition and civilian possession after detach. [Browser results](evidence/loaded-tow/browser-results.json).

**Hookup follow-up:** The owner requested angled hookups. The rig now accepts a clear diagonal line behind its rear winch. An unsuccessful attempt displays the reason. Brave verified attachment and movement with the rig 20 degrees off the tank's heading, a side-on rejection, and feedback for an operational tank. The full gate and repair test passed again.

**Original assignment:** Implement the player-driven heavy tow on dry land in River Farms. Use the roster handoff, support clear hookup and safe detach, and tow the original disabled tank through the post gate into a service bay. Verify loaded movement, blocked approaches, drop-off, timed repair, and reboarding in the same run. Fog performance remains separate.

**Outcome: SUCCESS for the local heavy-tow slice.** Brave verified handoff to the rig at its authored parking spot, rejection of obstructed and misaligned hookups, player-driven loaded movement and turning, a stop when the trailing tank hit an obstruction, and detach and reattach. On the south approach the rig towed the original tank about 396 units with the gate held open for the load. Portrait touch dropped it in the bay. The eight-second service restored the same tank, which was reboarded in landscape and driven under player control. Unrelated building damage survived. The test staged vehicles on the dry approach for repeatable clearance measurements. The Pages package built locally. [Results and captures](evidence/loaded-tow/). Reproduce with `node tools/verify-browser.mjs --loaded-tow`.

## Allied vehicle roster and timed switching

**Current assignment:** Implement local commandeering and timed transfers to discovered, operational, unoccupied Allied vehicles, including after a breakdown. Verify eligibility, delay, cancellation, and retention of world state. The owner deferred exploration and fog performance tuning until after switching. Towing remains a later assignment.

**Outcome: SUCCESS for the local switching slice.** Brave opened a transfer from the tactical map, completed nearby boarding and a remote switch, cancelled a countdown, and rejected a target that caught fire. Local boarding made the West Farm saloon Allied and added it to shared sight. The player then switched to that car from a wreck using emulated touch. The test measured a 1.06-second local preview, a 5.72-second remote preview, and the 12-second cap. Vehicle positions and unrelated world damage were preserved. The static site package built and its service worker passed syntax validation. Physical handset and live deployment are unverified. Reproduce with `node tools/verify-browser.mjs --vehicle-roster`. [Results and captures](evidence/vehicle-roster/).

## Tactical exploration and Allied vehicle switching

**Prior assignment:** Implement the revised River Farms exploration and visibility model for owner review. Provide shared Allied sight, full-detail last-seen scenery, and independent **Require Exploration** and **Fog of War** settings. Verify hidden changes and all four setting combinations.

**Prior implementation: FAILED owner visual review.** The first prototype substituted a tactical schematic for the remembered battlefield and used only the controlled vehicle for sight. The revised implementation replaces those rules.

**Revised implementation: PARTIAL pending owner visual review.** Brave verified shared sight from parked vehicles and the remote south guard shack, loss of sight after the shack was destroyed, and continued sight while an overlapping source remained. The remembered barn kept its original roof after destruction under fog, and an unseen vehicle appeared only when Allied sight returned. Browser checks passed all four settings combinations, both touch layouts, persistence across reload, and retention of remembered scenery across terrain cache eviction. The built Pages package includes the revision. Physical handset behavior and owner visual acceptance remain pending. [Browser results](evidence/exploration/shared-sight-results.json) · [Remembered battlefield](evidence/exploration/remembered-intact.png) · [Live battlefield after return](evidence/exploration/live-return.png).

**Authorization:** Design and planning. The owner approved persistent exploration during a run, discovery-based access to Allied vehicles, local commandeering of civilians, and distance-based transfer delays. Document the rules, the implementation order, and direct acceptance checks. Implementation is a separate assignment.

**Owner follow-up:** Keep the actual last observed world visible with a light gray tint. Give each Allied vehicle and structure a sight radius. Provide independent **Require Exploration** and **Fog of War** settings with all four combinations.

**Planning outcome: SUCCESS.** The [exploration and vehicle switching plan](docs/EXPLORATION-AND-VEHICLE-SWITCHING.md) defines map visibility, roster eligibility, transfer timing and cancellation, and recovery integration. The [roadmap](docs/ROADMAP.md#field-repair-post-exploration-and-recovery) sequences exploration first, switching second, and the dry-land heavy tow third. Runtime behavior remains unverified.

## Phase 2 — Player-driven vehicle recovery

**Authorization:** Design and planning. The owner selected player-driven recovery from the Field Repair Post after approving the outpost. Define how the player takes control of a rig, hooks up a disabled vehicle, drives the tow home, and returns the original vehicle to service in the same run. This supersedes the earlier automatic dispatch proposal. Implementation is a separate assignment.

**Planning outcome: SUCCESS.** The [Phase 2 plan](docs/FIELD-REPAIR-POST.md#player-driven-recovery) records the player flow, recovery limits, service behavior, staged implementation, and direct acceptance checks. The first playable slice is one complete heavy-rig tank recovery on dry ground. Runtime behavior and tuning remain unverified until implementation.

## GitHub Pages deployment reliability

**Authorization:** Owner authorized fixing and pushing the deployment workflow after the failed deployment of `f5123a3`. Separate artifact creation from deployment so retrying a failed deployment does not upload duplicate Pages artifacts. Handle delayed artifact visibility on the initial deployment. Verify the workflow locally and confirm the pushed commit's GitHub Pages deployment succeeds.

**Acceptance:** A fresh workflow run builds and uploads one Pages artifact, deploys that artifact successfully, and a deployment-only retry does not upload another artifact. Record run evidence and any remaining limits.

## Field Repair Post perimeter

**Authorization:** Add a temporary sandbag wall and entrance guard shack. Keep both vehicle approaches usable and reserve space for future expansion. Verify the perimeter and shack in the live renderer and check wall collision and vehicle access.

**Owner follow-up:** Add an automatic barrier across the motor-pool opening as well as the main entrance.

**Layout follow-up:** Set the back wall farther west and move the outpost contents back from the two gates to establish a wider internal vehicle aisle.

**South gate follow-up:** Move the motor-pool gate from the east wall to the marked stretch of the south wall. Close the old opening with sandbags and connect the new approach to the road.

**South guard shack:** Added a matching sentry booth on the inside of the south wall beside the gate. The live browser checks found both booth footprints and passed vehicle traversal in both directions at the south gate.

**Verified after the layout changes:** Chromium drove the widened interior aisle, confirmed that solid sandbags close the old east opening, and drove out and back through the new south gate. The south barrier blocked the full opening when closed and lowered after the tank cleared it. [South gate and road approach](evidence/field-repair-post/outpost/motor-pool.png)

**Verified in Chromium:** The closed striped boom blocks the full main entrance. It rose before the tank crossed in either direction and lowered after departure. The tank also drove out the motor-pool opening and stopped on contact with the western wall. A wider test footprint cleared the west aisle and southern expansion area. The combined overview and raised-gate captures are ready for owner visual review. [Browser results and captures](evidence/field-repair-post/outpost/)

**Motor-pool barrier:** Chromium verified full-width collision when closed, automatic opening for outbound and inbound tank travel, and closure after departure. The main gate checks also passed. [Motor-pool gate](evidence/field-repair-post/outpost/motor-pool.png)

## Building-repair truck

**Authorization:** Implement a driveable Allied engineer truck with a timed contextual repair for collapsed tents and buildings. Verify rebuilding a tent and a house, restoring the original collision, and rejecting fire, blocked footprints, or interrupted work.

**Outcome: SUCCESS.** Chromium verified boarding and driving the truck, rebuilding the workshop via keyboard and the farmhouse via emulated touch, and restoring both solid footprints. The browser checks rejected the burning workshop and a footprint occupied by the truck. Driving interrupted the rebuild and preserved the rubble for a retry. Reproduce with `node tools/verify-browser.mjs --building-repair`. [Results and gameplay captures](evidence/field-repair-post/building-repair/)

**West Farm regression:** The red barn and silver-roofed shed share a small part of their original collision footprints. Repair now permits this original overlap. Chromium verified that both buildings could be collapsed and then rebuilt in the reported order, shed first and red barn second. [Rebuilt West Farm](evidence/field-repair-post/building-repair/west-farm-rebuilt.png)

**Spare truck:** Two engineer trucks now start at the post. The Chromium check destroyed the original truck, boarded and drove the spare, and completed the tent and building repairs with it. [Browser results](evidence/field-repair-post/building-repair/browser-results.json)

## Phase 1: Allied Field Repair Post

**Owner follow-up:** The outpost's appearance was approved. Expand parking and stage an additional fuel truck and several tanks. Building repair via a driveable truck is recorded as a design proposal.

**Perspective correction:** Replaced all three intact tent sprites with strict roof-plan artwork and adjusted the footprints to match. [Current north-up view](evidence/field-repair-post/outpost/spawn-north.png)

**Authorization:** Build the WWII Allied outpost in the west-side clearing southwest of West Farm. The owner confirmed the area shown in the existing west-side screenshots. Survey the exact footprint, build the facility, and establish it as the new-game spawn. Include multiple original true-overhead tents, a maintenance area with vehicles under repair, parked military Jeeps and support vehicles, and parked light and heavy recovery vehicles. Medical, sleeping, and mess tents are candidate uses for the layout. Working towing and recovery follow owner visual approval of the outpost.

**Acceptance:** Verify the spawn and road access in-game. Use the shared building contact and destruction systems for tents and structures, with tents substantially weaker than a house and able to ignite. Demonstrate ignition and destruction and compare against a house under comparable hits. Inspect actual gameplay captures in both camera modes and both mobile layouts, and obtain the owner's visual approval before the towing phase. [Field Repair Post plan](docs/FIELD-REPAIR-POST.md#site-and-spawn)

**Status:** PARTIAL pending owner review of the integrated outpost. The Chromium survey and in-game checks measured approximately 250 world units of conservative clearance from the post and approach envelope to the nearest civilian building. A fresh tank drove east from the post onto the west road using keyboard input. One shell ignited the workshop and it collapsed after approximately 3.5 seconds. One equivalent shell left the farmhouse standing with 99 of 125 integrity. Browser evidence includes both cameras and emulated portrait and landscape. Physical handset behavior remains unverified. Reproduce with `node tools/verify-browser.mjs --repair-post`. [Captures and measurements](evidence/field-repair-post/outpost/)

## Field Repair Post, towing, and repairs

**Authorization:** Design and planning. Define the River Farms site and new-game spawn, actual outbound and return towing, and repair at the post. Document site-selection gates, the recovery flow, implementation order, and direct acceptance checks. Implementation is a separate assignment. [Design and implementation plan](docs/FIELD-REPAIR-POST.md)

## Localized vehicle crash damage and field repair

**Outcome:** PARTIAL pending owner visual approval. Implemented contact-localized front, rear, and side damage, progressive deformation and applicable glass damage, and distinct shell-hit visuals. The first field repair uses a 3.5-second action from the stopped maintenance truck for a reachable, parked, operable, non-burning vehicle on dry ground.

- Desktop Brave inputs produced separate front, rear, and left-side crash marks on the sedan. The front and rear impacts fractured the respective windows. A separate shell hit added a shell mark to a vehicle that already had crash marks. Gameplay screenshots show the crumpled areas. Small glazing makes individual crack lines subtle at normal zoom. [Impact measurements](evidence/vehicle-service/browser-results.json) · [Side impact](evidence/vehicle-service/side-impact.png)
- **R** started the timed repair. Driving interrupted it with the sedan's condition preserved. The portrait touch action completed repair with all damage cleared and the parked sedan's position and heading preserved. Touch was emulated in Brave. [Repair in progress](evidence/vehicle-service/repair-in-progress.png) · [Completed repair](evidence/vehicle-service/repaired.png)
- The fleet regression passed switching, vehicle handling, light tank aim, fuel-truck damage, and vehicle-specific fording. The local Pages package built with 123 offline files and its worker passed syntax validation. Reproduce with `node tools/verify-browser.mjs --vehicle-service` and `--vehicles`, with `IRON_SALVO_CHROME` set to Brave. [Fleet regression](evidence/driveable-vehicles/browser-results.json)

## Driveable vehicles and vehicle switching

**Outcome:** PARTIAL pending owner visual review. The local build implements the [driveable vehicle vision](DESIGN.md#2b-owners-vision-for-driveable-vehicles) with a timed handoff, the existing tractors, eight new parked vehicles, shared depth limits, and progressive damage. Civilian ownership consequences remain open. [Marked playtest guide](docs/VEHICLE-PLAYTEST.md)

- Verify keyboard and touch switching, obstruction and movement guards, switching back, and preservation of damage and position. Verify that armed vehicles retain independent turret aim and that vehicle-specific movement, collision, and water limits apply.
- Add true-overhead period civilian cars and a cargo truck, army fuel and maintenance trucks, and an additional tank type. Give driveable vehicles progressive damage and wrecks with appropriate fire and explosion effects. Verify a distinct fuel-truck detonation and provide locations for playtesting.

- Desktop Brave verified that the player must stop by the target and that an obstructed walk leaves the current vehicle occupied. Keyboard and emulated-touch switching both worked. The parked tank and damaged tractor retained their position and condition. [Boarding evidence](evidence/driveable-vehicles/boarding/browser-results.json)
- Brave verified the new parking footprints, drove the army tanker and maintenance truck, aimed the light tank's turret independently, and exercised the north ford with the sedan and civilian cargo truck. The sedan sank and recovered on its entry bank. The cargo truck completed the crossing. Regular player fire moved the fuel truck through damage, ignition, and an animated detonation. [Fleet verification](evidence/driveable-vehicles/browser-results.json) · [Fuel-truck fireball](evidence/driveable-vehicles/fuel-truck-explosion.png)
- The river regression passed with the original tank. The local Pages package built with 120 offline files and the generated worker passed its syntax check. Physical handset review remains open. Reproduce the new checks with `node tools/verify-browser.mjs --vehicles`, `--vehicle-boarding`, or `--vehicle-guide`, with `IRON_SALVO_CHROME` set to Brave.

## River Farms traversal, recovery, and destructible bridges

**Outcome:** PARTIAL pending owner visual review. The local build implements river depth, same-bank recovery, three off-road fords, and destructible wood, steel, and stone/concrete crossings. [Marked playtest directions](docs/RIVER-PLAYTEST.md)

The owner clarified that fords are natural shallows entirely inside the water. The approach artwork was removed and the gravel shelf ends at the waterline. Brave verified each shore comparison, drove all three crossings in both directions, and confirmed sinking and entry-bank recovery on a deliberate departure into deep water. [Shoreline and crossing checks](evidence/river-farms/fords/browser-results.json)

- Verify intact crossings both ways, recoverable partial immersion, sustained deep-water sinking, restart, and same-bank recovery including near the far side. Keep the existing run and damage on recovery. Check both cameras and touch dialog access.
- Verify each ford end-to-end and a deliberate departure into deeper water. Use data-driven wading limits for the active tank. Apply those limits to trucks and tractors as they become driveable.
- Verify localized shell hits, multiple damage states, section support loss under a vehicle, spreading wooden fire, and the difficulty order across the material variants. Provide annotated gameplay screenshots and directions from spawn for the owner playtest. Keep artwork quality and the existing dry-land experience under review.

- Brave verified intact crossings in both directions, a slight overhang, shallow retreat, deep-water sinking, restart, keyboard and emulated-touch recovery, and a blocked recovery location that returned the tank safely to the same bank. [Traversal evidence](evidence/river-farms/traversal/browser-results.json)
- Brave crossed North Meadow, South Meadow, and Lower River fords both ways. The nearest bridge is roughly 1,211 to 1,518 units away, based on straight-line distances from the ford centers. Driving away from the marked shallows triggered sinking and entry-bank recovery. [Ford evidence](evidence/river-farms/fords/browser-results.json)
- A tank-fired hit damaged the near wooden section. An incoming hit started a fire that spread across the wood and dropped a stopped tank. A masonry collapse under a moving tank near the far side still sent recovery to its entry bank. Steel and stone/concrete sections took six and ten comparable hits to fail. The owner spotted that dirt visually filled the collapsed span. The corrected draw order exposes water, verified by sampling the visible gaps at all three bridges and inspecting the new screenshot. [Bridge checks](evidence/river-farms/bridges/browser-results.json) · [Corrected wooden gap](evidence/river-farms/bridges/wood-gap.png)
- Reproduce with `node tools/verify-browser.mjs --river`, `--fords`, and `--bridge-damage`. `--river-guide` captures the marked views. The desktop Brave offline launch and update test passed during this work. Trucks and tractors are future driveable vehicles. [Offline evidence](evidence/river-farms/offline-regression/browser-results.json)
- After the draw-order fix, a new visual baseline confirmed identical placement records and unchanged North Village and Woodland Outpost screenshots. The existing road, grass, ordinary narrow-lane, and camera checks passed against that baseline. [Visual baseline](evidence/river-farms/visual-baseline/browser-results.json) · [Handling regression](evidence/river-farms/handling-regression/browser-results.json)

## Desktop installation in Brave

- The owner reported that the in-game install button only showed browser-menu instructions. The existing Brave profile offered **Open in Open Foto Touch** for Iron Salvo's URL and did not offer Iron Salvo installation there. This Brave build does not expose `navigator.install()`.
- In a separate Brave profile, the live site's button opened the native installation dialog. **Add desktop shortcut** was selected before confirming. Brave reported success, the game opened in a standalone window, and Windows created `Iron Salvo.lnk` targeting the installed app in that separate profile. The original profile and Open Foto Touch were preserved.
- The site labels the control **Install app** when the browser provides a native installation method. Otherwise it offers **Install help** with instructions for the current device. No changes to the existing app identity or offline release scope.

## Installable Iron Salvo and GitHub Pages release

**Outcome:** SUCCESS for the deployed release and desktop Brave verification. GitHub Actions published commit `04b4a6c` from `main` at [Iron Salvo](https://guardst7.github.io/iron-salvo/). Brave confirmed the published release, found no browser installability errors, and relaunched it offline. [Deployment](https://github.com/guardst7/iron-salvo/actions/runs/49811581064) · [Hosted verification](evidence/pwa/hosted/browser-results.json)

- Desktop Brave verified both touch layouts with emulated input, the install button's prompt wiring and menu fallback, a cold offline launch, and the verified update between two builds. Switching orientation preserved the tank state. The open game kept the current release until the player chose to restart. Physical handset installation remains unverified. [Local browser evidence](evidence/pwa/browser-results.json)

## River Farms two-track trail rollout

**Outcome:** SUCCESS. The owner approved the appearance of the three tractor-width trails and deferred making the ruts look a little messier to a later tuning pass. One trail is visible on the tank's right at spawn and curves south beside the river. Another turns north from the main road just after the first bridge. The lower-west field spur is the third. [Spawn view](evidence/farm-trail-rollout/verified/desktop-north.png) · [East of the bridge](evidence/farm-trail-rollout/verified/east-bridge-trail.png)

- Desktop Brave verified that both new routes read as dirt in the ruts and grass in the center and on the verge. The two new junctions and curves were inspected at gameplay zoom. The 13,259 placement records and the north-village and woodland views matched their pre-rollout baselines. [Rollout evidence](evidence/farm-trail-rollout/verified/browser-results.json)
- The full terrain-handling regression passed in desktop Brave. It checks forward and reverse speeds, acceleration, braking, turning, surface transitions, and camera independence. The ordinary narrow-lane drive now uses the intact continuation farther south because its previous test location became part of the starting-farm trail. [Handling evidence](evidence/farm-trail-rollout/handling-regression/browser-results.json)
- Reproduce the rollout checks with `node tools/verify-browser.mjs --farm-trail-rollout` using `IRON_SALVO_CHROME` set to Brave. The pre-rollout captures and pilot evidence remain available.

## River Farms two-track trail pilot

**Outcome:** PARTIAL pending owner visual approval. The single-trail implementation and desktop Brave checks are complete. The first West Farm candidate was already inside a dirt yard. The pilot uses the existing lower-west field spur from `(-2510, 1210)` to `(-2210, 1520)` with the original tractor-based dimensions. [Design and verification plan](docs/TERRAIN.md#river-farms-pilot--tractor-width-two-track-trail)

- The baseline and pilot screenshots at gameplay zoom show two continuous dirt ruts, a visible grassy center, and a junction that blends into the main road. The ruts use the rear tires of the existing red and green tractors for scale. The heading-up capture also shows the trail aligned beneath the tank. [Before](evidence/farm-trail/lower-west-baseline/spur-bend.png) · [After](evidence/farm-trail/verified/spur-bend.png) · [Heading-up](evidence/farm-trail/verified/spur-hull-camera.png)
- The centered pass hit zero dirt samples and covered 47.5 units in 0.783 seconds. The offset pass hit three and covered 61.6 units in the same time. The junction went from six road samples to partial rut contact with continuous speed. Point probes passed on both ruts, grass, and the road junction. [Brave measurements](evidence/farm-trail/verified/browser-results.json)
- All 13,259 placements and the spawn screenshot matched the baseline. Full road and open grass held 168 and 111.3 units per second. No page errors were recorded. Reproduce with `node tools/verify-browser.mjs --farm-trail` using `IRON_SALVO_CHROME` set to Brave.

## Road width and speed tuning

**Outcome:** The revised speeds, road-width checks, and off-road barn regression passed in desktop Brave. Owner feedback on handling feel remains open.

- River Farms' main road widened from 65 to 73 world units. Drawing and track sampling use that width, which fits the existing placement clearance. The map kept all 13,259 draw placements. Narrow lanes stay 29 units wide. [New visual baseline](evidence/road-width/baseline/)
- Forward top speeds measured **168 on a fully sampled road** and **111.3 on grass**, compared with 159 and 116.1 on the previous tuning. A real drive 12 world units off the reference centerline held all six road samples and reached 168. Partial track contact still blends rates, and baseline yard, bridge and water handling keeps its previous cap. [Measurements](evidence/road-width/handling/browser-results.json) · [Offset driving capture](evidence/road-width/handling/road-offset.png)
- The existing barn damage and ram-through checks passed at the lower grass speed. To reproduce in Brave, run `node tools/verify-browser.mjs --terrain-resistance --road-width-tuning` and `node tools/verify-browser.mjs --barn-damage --road-width-tuning`. The earlier visual evidence remains in its original folders. [Barn regression](evidence/road-width/barn-regression/)

## More noticeable road and grass handling

**Outcome:** The revised contrast and existing barn progression passed in desktop Brave. Owner feedback on driving feel remains open.

- Grass now uses 73% of the firm-ground top speed and 62% of its acceleration. Brave measured 159 versus 116.1 world units per second and about 0.35 versus 0.53 seconds to reach 80. In approximately 2.2 seconds the road run traveled 297 units, and the parallel grass run traveled 214. The narrow-lane blend, road-edge transition, reverse, steering, and braking checks also passed. [Measurements](evidence/terrain-tuning/browser-results.json)
- The starting barn still took progressive damage and opened a drivable breach on a hard ram. Both runs matched the intact spawn baseline and recorded zero page errors. [Barn regression](evidence/terrain-tuning/barn-regression/)
- Reproduce in Brave with `node tools/verify-browser.mjs --terrain-resistance --terrain-tuning` and `node tools/verify-browser.mjs --barn-damage --terrain-tuning`. The previous tuning and its evidence are retained below.

## River Farms road and grass resistance

**Outcome:** SUCCESS for the first terrain-resistance slice. Firm roads and tagged yards retain the previous rates. Grass reduces speed, acceleration, braking rate, and hull turn rate. Six track samples blend the two profiles. Existing deck and river geometry retain the previous handling rates while the water-support work remains open. [Terrain design and tuning](docs/TERRAIN.md#first-playable-slice--firm-road-and-grass)

- Desktop Brave measured road and grass forward limits of 159 and 130.4 world units per second. Time to reach 80 was about 0.33 and 0.43 seconds. Stopping distances from 80 were 9.6 and 10.7 world units. Reverse limits were 91 and 74.6, and the measured grass turn rate was about 86% of the road rate. All runs used normal keyboard input except that the braking comparison initialized both runs to the same speed. [Measurements](evidence/terrain-resistance/browser-results.json)
- Three of six samples read as firm on the narrow lane. Crossing a road edge changed the mix without a speed snap. Both camera modes gave the same surface result at the same pose, and mouse aiming worked independently. [Mixed lane](evidence/terrain-resistance/mixed-lane.png) · [Road crossing](evidence/terrain-resistance/road-crossing.png)
- Three matched views were byte-identical to the intact baseline. Solid contact, retreat, the hay shove, and the existing barn progression through fire and breach passed again. All three focused Brave runs had zero page errors. [Visual and contact regression](evidence/terrain-resistance/regression/) · [Barn regression](evidence/terrain-resistance/barn-regression/)
- Terrain lookup is in `terrain-handling.js`, connected to `battlefield.js` and `game.js`. Tuning is in `config.js` and River Farms opts in through its map descriptor. To reproduce, set `IRON_SALVO_CHROME` to the Brave executable and run `node tools/verify-browser.mjs --terrain-resistance`, `node tools/verify-browser.mjs --terrain-regression --building-contact --map-visual`, and `node tools/verify-browser.mjs --terrain-regression --barn-damage`. This verification covers desktop input.

## Rolling hay bales

**Outcome:** The rolling and tumbling checks passed in desktop Brave. The new rolling art is ready for owner review.

- The five River Farms stacks contain 15 individual circular fixtures. The original stack stays visible until disturbed. The tank can shove individual bales, and bales can transfer motion to their neighbors. Rolls use the distance traveled. A harder strike triggers a short end-over-end tumble, then drag brings the bales to rest.
- A real keyboard run into the stack by the starting barn displaced all three bales by about 95–97 world units in the recorded run. The lead bale tumbled, and all three finished at rest with their collision footprints at their new positions. The audit found no initial overlap across the 15 bales. [Tumbling](evidence/hay-rollout/tumbling.png) · [Settled bales](evidence/hay-rollout/settled.png) · [Measurements](evidence/hay-rollout/browser-results.json)
- All three matched Brave views were byte-identical to the baseline. The east farm stack moved 13 world units south to clear the barn wall. All other object placements matched. The previous contact suite passed against the updated layout, including a mirrored barn corner approach and real displacement through the hay stack. [Regression](evidence/hay-rollout/regression/)
- The shared movable-object solver now handles circular footprints and bale-to-bale pushes. The runtime changes are in `battlefield.js`, `game.js`, `solid-contact.js`, `tractor-interaction.js`, and `maps/river-farms.js`. The side-on bale uses generated art. Reproduce with `node tools/verify-browser.mjs --hay-rollout` and `node tools/verify-browser.mjs --building-contact --map-visual --hay-regression` using Brave via `IRON_SALVO_CHROME`. [Art and rebuild instructions](art-source/HAY-BALE-ROLL-PROMPT.md)

## River Farms object-by-object rollout

**Outcome:** PARTIAL pending owner art review. The rollout and functional checks passed for all 55 buildings across 15 types, five tractors, and six farm carts. The handoff records each completed type.

- **Buildings verified.** Added damage to both remaining corrugated barns and the four red-roof barns. Those barns can open a drivable breach. All other building types take localized bump and shell damage and can collapse into passable rubble. Light structures and heavier masonry have separate resistance values. Existing intact sprites and building-specific outlines remain the basis for drawing. New clay, slate, metal and wood artwork is reused only across types with matching materials. [Per-type checkpoints and evidence](HANDOFF.md) · [Generated art and prompts](art-source/OBJECT-ROLLOUT-PROMPTS.md)
- **Vehicles verified.** Both red tractors, all three green tractors, and all six carts have stable interactive identities and mapped footprints. Real input at representative placements verified shoving, tipping, and wreck formation when fired upon. Carts are easier to tip and break into wooden debris. The north village cart uses an inset footprint to fit beside the shed with its original map placement. [Vehicle captures and measurements](evidence/object-rollout/)
- **Integrated River Farms verified in desktop Brave.** The fixture audit covered all 66 target objects. All 13,259 placement records matched the baseline, and three intact captures matched byte for byte. Representative static solid contacts and the original barn damage, animated fire, and breach regression passed with zero page errors. Individual type checks used real controls from selected setup poses. The audit covers every map instance, and driving and firing checks cover representative instances by type. [Integrated evidence](evidence/object-rollout/integration/) · [Original barn regression](evidence/object-rollout/barn-regression/)
- The rollout changes map descriptors, object damage, movable-object profiles, drawing and shadow updates, and the existing browser harness. Set `IRON_SALVO_CHROME` to the Brave executable and run `node tools/verify-browser.mjs --building-contact --map-visual --rollout-integration` and `node tools/verify-browser.mjs --rollout-barn-regression`. Focused modes are `--barn-rollout`, `--building-rollout=<type>`, and `--push-rollout=<type>`. Mobile and final visual approval remain open.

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

## Owner-authorized task — Ammunition depletion and logistics (2026-12-22)

**Authorization:** The owner explicitly assigned the pasted “Autonomous Ammunition Logistics Implementation” request. This task authorizes finite weapon ammunition, configured independent vehicle inventories, centralized firing consumption, ammunition supply vehicles, an Armory Depot, compatible resupply and UI feedback within the existing architecture. It does not authorize missions, territory, resource economies, construction, or unrelated gameplay changes.

**Scope:** Reconcile the existing working-tree ammunition configuration hooks. Configure ammunition types and capacities for armed vehicles, consume ammunition only on successful shots, and prevent firing when empty. Add a reusable transfer model with conservation, compatibility, range/stationary/operability conditions and receiver capacity; add configurable ammunition supply vehicle stock and replenishment at an Armory Depot; add depot resupply for compatible combat vehicles. Add desktop/mobile HUD status and supported transfer interaction. Preserve fuel behavior and all existing weapon, vehicle, camera, PWA and control behavior. Keep all runtime data/configuration offline-compatible.

**Acceptance:** (1) validated human-editable ammunition tuning and structural definitions; each vehicle has independent initialized inventory. (2) Successful shots consume exactly one configured round, while invalid/blocked/empty attempts consume none; no negative inventory and resupplied weapons fire normally. (3) Supply vehicle and Armory Depot transfers obey compatibility, capacity, source stock, eligibility, interruption and conservation, including supply vehicle replenishment. (4) Desktop and portrait/landscape mobile display current and depleted ammunition and give clear transfer outcomes without disrupting controls. (5) targeted automated tests cover initialization, depletion, multiple ammo types, transfer edge cases/conservation/config validation; applicable existing regression tests and browser integration checks run. (6) configuration and source are included by the offline PWA. (7) relevant docs updated; feature work is reviewable on `feature/ammunition-logistics`, with existing user changes preserved and `main` untouched.

**Implementation notes:** The current working tree already has uncommitted fuel multiplier work and initial ammunition hooks. Preserve those changes and their staged/unstaged state. Do not publish or push. The branch at task start is `feature/ammunition-logistics`, commit `2fc104255855a021c8a5ea10841bf8c829b6ac42`. Feature commits must exclude unrelated pre-existing changes; if that cannot be done safely, report the blocker instead of including them.

**Status:** Authorized; implementation not yet verified.

**Owner-directed corrective execution:** Resume on `feature/ammunition-logistics` with the owner-provided backup accepted as valid. Preserve existing fuel behavior and uncommitted work. Correct the ammunition deviations documented in the compliance audit, including the dedicated supply truck, distinct Armory, separate ammunition controls and transfer verification. Use parallel implementation and independent design supervision, run applicable regression and offline tests, and demonstrate Git rollback in isolation. Keep `main` and remote repositories untouched.

**Implementation status (2026-12-22): PARTIAL.** Finite independent tank-shell inventories, successful-shot depletion, empty-shot blocking, the maintenance-truck supply role, conserving field transfers, and Armory refill for combat and supply vehicles are implemented. `node --test tools/ammunition-logistics.test.mjs tools/configuration-loader.test.mjs` passes (10/10). `node tools/verify-browser.mjs --ammunition` verified firing/depletion, tank and truck replenishment, a 2-round conserved field transfer, rejection of moving/burning sources and moving recipients, and dashboard placement in 390×844 portrait and 844×390 landscape emulation. `node tools/configuration-pwa-check.mjs --all-entities` passed with 109 config JSON files fetched offline. The broader `tools/entity-configuration.test.mjs` currently fails at its pre-existing fuel multiplier assertion (expected 10, working-tree configuration is 20); the current assignment did not change that fuel value. Implementation commits are `beaa4c19f0568cfb5d73d0cc51a179823e7970b9`, `60bd2a08ce8df9a0d4b58dd56e8a938f3d6f9ee1`, and `4e1e429e158d0a7969d87e1337cc56d80d00af64`. The existing `node tools/verify-browser.mjs --fuel-depot` check reached its known 320×640 dashboard/tow-control overlap and stopped there, after validating the expanded menu action count. Broader regression verification and documentation commits remain outstanding.

### Supervised corrective result

**Outcome — PARTIAL.** The corrected application runs locally on `feature/ammunition-logistics`. It has a dedicated driveable ammunition truck, a distinct and reachable Armory Depot, and separate ammunition controls. The maintenance truck's definition matches the pre-feature baseline. Field and depot transfers use simulation time, and field transfers conserve whole rounds through interruption. Parallel vehicle and Armory work received independent design review. Owner visual approval is pending.

| Requirement | Direct verification |
|---|---|
| Independent inventory, successful shots, depletion and recovery | Chromium verified one round per shot, zero loss on a blocked shot or empty attempt, and firing after depot refill. Node tests exercised multiple ammunition types, capacity limits and invalid configuration. |
| Dedicated truck, Armory and transfer | Chromium drove the truck from its parking spot and drove a tank through the east gate into the bay. Both vehicle classes replenished at the Armory. A field transfer moved two rounds and conserved source and receiver stock. A moving recipient interrupted another transfer after one round, with that round retained. |
| Controls and regressions | Chromium verified ammunition status and touch interaction in portrait and landscape, including aiming-stick taps with an armed tank and clearance at 320×640. The settings-camera and vehicle-roster scenarios passed. Physical-device testing was outside the measured evidence. |
| Offline | The installed Chromium build launched offline and fetched all 112 production configuration JSON files from cache. |
| Git recovery | In an isolated Git index, the reverse patch for the four original feature commits reproduced the exact baseline tree. Reapplying it reproduced the exact original feature tree. The live branch references and index entries were preserved. |

The Node suite passed 13 checks and failed its pre-existing fuel multiplier assertion. The working-tree tuning is `20` and the assertion expects `10`. The fuel-depot browser regression passed. The corrections are in the feature working tree with the pre-existing edits preserved.

[Browser measurements](evidence/ammunition-correction/browser-results.json) · [Armory screenshot](evidence/ammunition-correction/armory-bay.png) · [Git rollback evidence](evidence/ammunition-correction/git-rollback.json)

## Owner-authorized follow-up — Compact ammunition interface

Replace the permanent ammunition quantity and standalone resupply button with a shell icon beside Fuel and a separate, dismissible Fuel-style menu. The menu shows the active vehicle’s current and maximum ammunition, retains existing resupply actions and reports their outcomes. Add a matching shell meter immediately below integrity using the same colors, thresholds and flashing cadence. Show weapon stock for combat vehicles and carried stock for the dedicated supply truck. Hide the meter for vehicles without ammunition. Keep existing fuel and ammunition mechanics, configuration, controls, camera modes and offline operation.

Verify live firing, resupply, zero-stock flashing and recovery, vehicle switching, Fuel and integrity regressions, desktop and touch controls, and compact layouts at 320 × 640, 390 × 844 and 844 × 390. Capture closed and open menu states, full, partial and empty inventory, and both touch orientations. Obtain pre-implementation and final design compliance reviews and independent runtime verification. Preserve the existing working tree and demonstrate that the UI changes can be reversed independently on `feature/ammunition-logistics`.

**Outcome — PARTIAL pending owner visual approval.** Independent Chromium testing verified startup, desktop and touch firing, dismissal, exact color thresholds, live red flashing at zero and its end on refill, and the correct weapon, supply and no-stock states on vehicle switching. Armory replenishment, field transfer and interruption, Fuel, integrity, camera and vehicle-roster browser checks passed. The packaged PWA launched and ran offline and served all 112 configuration files from cache. The Node suite passed 13 checks and retained the pre-existing failure where the fuel multiplier assertion expects `10` and the current tuning is `20`. Physical handsets were not tested.

The supervisor inspected the source and desktop and mobile captures and cleared the final layout. After the narrow portrait check detected Fuel dropdown clipping, the Ammunition button was placed immediately to the left of Fuel to keep Fuel's horizontal position. The corrected dropdowns fit the three requested touch layouts. Compared with the pre-task game, the closed HUD occupies less area at all four tested sizes. [Screenshots and browser measurements](evidence/compact-ammunition/) · [Matched footprint measurements](evidence/compact-ammunition/footprint/measurements.json)

The UI-only patch is based on the pre-task working tree. Reverse application reproduced those exact files in isolation and forward application reproduced the implemented files. Existing changes overlap the task in shared files, so the local index and branch were left as they were. [UI-only patch](evidence/compact-ammunition/ui-only.patch) · [Git rollback verification](evidence/compact-ammunition/git-rollback.json)
