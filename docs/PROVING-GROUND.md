# Iron Salvo — Enemy-free proving ground and phase acceptance

**Status: Proposal only.** A resettable, enemy-free map is one way to try an interaction. Whether it becomes permanent and which experiments it hosts are open decisions. Phase 1 stopped during baseline verification. [Task record](../TASK.md)

## 1. Why a proving ground

A proving ground would let the player try world interactions without opponents or mission pressure. One approach is a small registered battlefield with the controls, artwork, and renderer used by River Farms.

Suggested stable map ID: `proving-ground`, launched through the existing query parameter, e.g. `index.html?map=proving-ground`. Keep default launch and current map IDs intact. Use recognizable stations, initially an open drive/turn area and solid obstacle with room to approach from multiple directions. Add other stations and small maps as mechanics arrive. No hostile AI, missions, timed combat pressure, automatic damage from opponents, or need to finish a mission to reach a station.

## 2. Access and controls

Retain ordinary keyboard/mouse and touch controls; make every enabled mechanic accessible normally in both camera modes. Provide an explicit, simple reset/restart of the test scenario (button/control or documented direct launch) and repeatable known start poses. Reset must restore vehicle, objects, dynamic terrain, timers and projectiles in affected scenarios, not merely teleport the tank. Retain selected player settings such as camera/orientation unless deliberately testing them. Any scripted repositioning or input injection for tests must be opt-in in this harness, not an exposed production cheat. Show a minimal optional diagnostics overlay or read-only verification snapshot; don't clutter the main game HUD.

Record when a test uses injected pose/commands instead of genuine drive input. Injected state can establish geometry and transitions, not prove input or actual driving. Extend the existing verification hooks in `js/game.js` and Node/Chromium harness where appropriate; also use lightweight pure-rule tests without browser rendering where practical. Keep prior evidence untouched or write a new dated/phase-specific location; do not overwrite history.

## 3. Progressive acceptance stations

These stations are optional examples. The current map object plan verifies visual parity and real contact on River Farms. An isolated setup may help with a difficult case. Station A preserves test ideas from the stopped Phase 1 assignment. [Map object plan](MAP-OBJECTS.md)

| Station / phase | Direct test and expected result |
|---|---|
| **A · Phase 1: movement and solid contact** | Open area: measured forward/reverse displacement, pivot and independent aim. Approach one or more representative static solid obstacles at different angles, including thin footprint and pure pivot near corner; result remains outside solid shape, speed/pose respond, reverse away without sticking. Verify hull-aware signed map bounds, repeated attempts and actual screenshots. Test different render cadence and large-but-supported step to catch tunneling. Reset and repeat. |
| **B · Phase 2: surface handling** | Same start, heading, throttle/time on firm road, grass and mud; record world distance, speed and braking/turning differences consistent with defined tuning. Straddle boundary and verify stable handling. No invisible hard edge along ordinary road, no surface changes caused by camera/orientation. |
| **C · Phase 2: river support** | Drive across intact bridge from both sides and at a supported diagonal, and a deliberately defined shallow ford. Both remain supported and traversable. Drive into a clearly marked deep section: demonstrate threshold/dwell, sink/disable state, motion cessation, reset. Approach deck edge and between water and bank; prove there is no center-point exploit or blanket river override. |
| **D · Phase 3: object cause and severity** | Test an intact barn against gentle/strong/repeated contact; compare separately reset real projectile hits. Record target ID, contact/impact point and cause, transitions and collider status. Visual evidence shows different cause/extent. Verify passability of an actual open section where declared. Test tree fall and crushable tractor/fence as representative types if in the task. Off-screen fire/changed state must follow defined time rules and survive re-entry. |
| **E · Phase 4: track and crop changes** | Drive forward, reverse and pivot through mud and a crop patch. Capture continuous swept tracks and clipped flattened rows at chunk boundaries. Verify actual world state is modified only along accepted path, not blocked movement or untouched rows. Leave far enough for chunk eviction then return; intact and changed terrain look correct. Reset restores pristine field. |
| **F · Phase 5: production-world integration** | Survey representative River Farms routes from start, villages/farms, river crossings and wooded areas; drive actual routes, not just teleport screenshots. Verify material and geometry match authored visuals, world-space shadows, coherent scale and improved road/field art; every migrated object type has explicit behavior. Do not require all props destructible or future theaters finished. |
| **G · Phase 6: weapons and passive targets** | Fire at moving-inert/scripted or stationary non-hostile targets to establish real projectile hit, target damage, firing/reload and approved vehicle/structure responses without retaliation. Later equipment/armor types tested with the same shared systems. |
| **H · Later: living world / AI** | Optional non-hostile animals/traffic and later scripted/enemy entities use the same navigation, terrain and collision/damage rules; disable them for world QA. Do not develop hostile AI until the foundational mechanics have passed and the owner authorizes it. |

## 4. Evidence method

- Use exact fixture IDs, initial poses, input timing, tuning revision, seed, map version/commit and browser/tool environment. Store relevant pre/post snapshots (pose, velocity, angles, support state, contacts, damage variant/collision footprint or terrain mutation counts when applicable), pass/fail assertions and screenshots.
- Assert tolerances before tests based on geometry and simulation timing; compare directly to measured behavior. Test input-driven motion and actual rendering in addition to pure functions. For turn collisions check swept corners, not just endpoints. For dynamic state use an ID lookup independent of current view and verify visible output on return.
- Test both camera modes and emulated portrait/landscape, including resizing during interaction; state must remain consistent. Retain physical phone/PWA verification gaps as gaps. No invented performance threshold: compare like-for-like measured baseline under a representative route; investigate material regressions.
- Require no unexpected console/page errors and no regressions within current scope. Some old browser routes assumed ghost-like movement through scenery; when production physics intentionally changes a route, preserve the original historical test evidence and replace a route only with an equivalent documented safe route maintaining its original camera, control, cache and motion assertions. Do not weaken or skip assertions to pass a changed implementation.
- Have one lead integrate, review and report direct evidence per criterion. Report failure or partial status when a requirement is unverified or fails; final visual approval belongs to the owner.

See [TESTING.md](TESTING.md) for the overall evidence contract.
