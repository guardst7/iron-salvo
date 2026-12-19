# Iron Salvo — Development Handoff

**Future vehicle recovery.** The owner wants play to continue after vehicle destruction through a nearby vehicle swap on foot or recovery when no suitable vehicle is nearby. Longer walks and tow-truck recovery are later possibilities. The current build still shows the restart dialog after destruction. [Owner’s vision](DESIGN.md#continuing-after-vehicle-destruction)

**Localized crash damage and field repair are ready for local Brave playtest.** Vehicle crashes dent the side or end that made contact. Strong impacts can fracture nearby glass. Drive the box-bodied maintenance truck east of the wooden bridge, stop alongside a damaged vehicle, and press **R** or tap **Repair…**. Brave verified localized dents, glass damage, distinct shell marks, repair interruption, and completed touch repair. Owner visual review is pending. [Playtest directions](docs/VEHICLE-PLAYTEST.md#crash-damage-and-repair) · [Current task](TASK.md#localized-vehicle-crash-damage-and-field-repair)

**Driveable vehicles ready for local playtest.** Stop alongside a parked vehicle and press **E** or tap **Switch to…**. The crew member crosses on foot before the target engine starts. The five tractors and eight new parked vehicles are driveable. Brave verified obstruction handling, keyboard and emulated-touch switching, the light tank turret, different ford outcomes, and the fuel-truck damage sequence. The original tank still passed the river regression. [Marked routes](docs/VEHICLE-PLAYTEST.md) · [Current task](TASK.md#driveable-vehicles-and-vehicle-switching)

**River Farms playtest build.** The local checkout has deep water, shallows, and same-bank recovery. Brave verified intact crossings, partial submersion, stationary and moving collapse cases, and recovery. The existing crossings now use wooden, steel, and stone/concrete decks. The wooden span supports spreading animated fire. [Marked playtest routes](docs/RIVER-PLAYTEST.md) · [Current task](TASK.md#river-farms-traversal-recovery-and-destructible-bridges)

**Ford checkpoint.** North Meadow, South Meadow, and Lower River are natural gravel shallows confined to the channel. Brave compared rendered banks with and without the ford, drove every crossing in both directions, and verified sinking and entry-bank recovery after leaving the shallows. The nearest bridge is at least 1,211 world units from each ford center. [Marked views](docs/RIVER-PLAYTEST.md#find-the-fords) · [Ford measurements](evidence/river-farms/fords/browser-results.json)

**Collapsed spans.** The owner identified dirt showing beneath a broken bridge. The updated terrain order leaves the river visible in the gaps. Desktop Brave sampled open water at the failed wood, steel, and stone/concrete spans and verified collapse and recovery. [Corrected screenshot](evidence/river-farms/bridges/wood-gap.png) · [Bridge measurements](evidence/river-farms/bridges/browser-results.json)

**Date:** 2026-12-16

**Handoff state:** River Farms now blends firm-ground and grass handling under the tank's tracks. Desktop Brave verified the handling difference, mixed-surface transitions, and the existing visual, contact, and barn scenarios.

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
