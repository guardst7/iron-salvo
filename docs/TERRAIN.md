# Iron Salvo — Vehicle handling, terrain and traversal

**Status: Design notes and proposed rules.** Deep water, shallow fords, road character, and crop damage reflect the owner's vision. Bridge support details, mud handling, visible ground tracks, lifetime of changes, and the order of experiments are proposals. [Design baseline](../DESIGN.md) · [Proposed roadmap](ROADMAP.md)

## 1. Tank movement and contact

The tank should feel like a heavy tracked vehicle, not a ship and not an arcade sprite passing through scenery. Preserve forward/reverse control, smooth rotation, stationary pivot, independent turret, and current camera and touch input. Begin from existing tuning; avoid replacing the handling model without evidence. Exact steering dynamics, speed calibration, slope effects, gear model, traction and mass are still open.

- Logical hull footprint: an oriented rectangle, capsule/rounded rectangle or small convex polygon matching the active tank's physical hull/tracks. Roof artwork, barrel swing and shadow are not automatically collision geometry. Initially only the hull participates in body collision; turret/barrel contact realism is not in scope.
- Broad phase uses swept footprint extents (translation and rotation); narrow phase checks actual rotated shapes. Avoid tunneling past thin objects, corner clipping, rotating through nearby walls and getting stuck in a persistent overlap. Test forward, reverse, oblique and pivot contact including signed world bounds. Resolve penetration safely; retain last valid pose if needed. A blocked tank stops or slides tangentially as appropriate, not teleports or continues reporting full motion.
- Object-specific interaction: solid obstacles block; small vegetation may bend/crush; selected trees, equipment and structures may resist then fail under sufficient contact; rubble/soft obstacles change traversal. Severity and effect depend on the actual contact and type, see [DESTRUCTION.md](DESTRUCTION.md). Do not decide destructibility by visible sprite size.
- Boundary collision must constrain the hull footprint rather than only its center; spawn and recovery cannot place a tank inside an obstacle. Keep map bounds authoritative.

No real-world armor values, detailed rigid-body stacks or vehicle suspension simulator are needed to achieve this game behavior. Introduce complexity when a direct test demonstrates need.

## 2. Terrain data and responses

Define terrain as queryable world material/support plus optional overlays and modification state, separate from painted textures. Candidate fields: material ID, traversal class, relative speed/acceleration/braking/turn or traction modifiers, water depth class, ground support, track-mark susceptibility, crop resistance; add only what is used. Tune ratios and thresholds after testing, not as historical or physical claims.

| Surface | Desired relative behavior | Feedback |
|---|---|---|
| Firm road / yard | Reliable movement; best or near-best traction depending on tuning. | Dust or light wear on dry unpaved roads; marks less pronounced than mud. |
| Grass/meadow | Traversable with reasonable handling; fewer obvious tracks on dry ground. | Flattened grass or subtle traces if enabled. |
| Farm track | Narrow wheel-rutted route with surrounding grass/soil; not an invisible rigid corridor. | Paired wheel ruts and grass through center; tank may straddle it. |
| Plowed soil / crop field | Traversable; heavier vegetation or loose soil can slow tank. | Disturbed soil and visibly crushed crops in the swept tracks/hull path. |
| Mud / soft ground | Slower acceleration/speed and altered braking/steering; no automatic immobilization unless designed. | Stronger ruts, darker disturbed soil, mud/dust as appropriate. |
| Shallow ford | Traversable if supports tank and within configured wading threshold. | Reduced movement, visible water interaction. |
| Deep water | Unsafe for normal non-amphibious tank; causes sinking/disabled outcome when defined threshold is exceeded. | Readable surface disturbance and sinking/disabled visual; explicit recovery/reset in test mode. |
| Intact bridge deck | Supported surface across the water, bounded by actual deck width and approaches. | Correct layering and aligned entries. |
| Rubble / damaged structures | Conditional passability, resistance or block depending on current footprint/state. | Congruent debris and changed appearance. |

Use meaningful relative values with unit validation in configuration. Do not apply arbitrary bonuses by texture. Test a constant throttle route and measured distance/time/acceleration on contrasting surfaces rather than checking a HUD label. Evaluate material from track contact regions or representative footprint samples; define a repeatable mixed-material policy so a single corner on a road cannot grant full road acceleration and crossing a seam does not oscillate. Avoid a full terrain heightfield in these phases.

## 3. Road and field design

Current painted main road is roughly 65 world units wide, and lanes 29; the provisional tank sprite is about 62.5 units wide. These are observed demo render dimensions, not approved physics scale. The main road therefore reads barely tank-wide; some lanes plausibly are footpaths or farm ruts. Do not uniformly widen every path: classify through roads, village streets, farm access/track and narrow footpaths with both visual character and traversal metadata. A tank may cross grass or choose a narrow path without being forced onto rails. Widen key routes/turns/bridge approaches only where needed; check physical clearance including corners, road-connected farmyards and building placements.

Author connected road centerlines with width, shoulders/verges and surface classification; use consistent geometry in validation and physics. Keep roof/props out of road travel corridors except intentional barriers. Use crop polygons and row orientation, farm geometry and hedgerows appropriate to the proposed French countryside. Corn is one requested example; other crops may be considered. The world should read as cultivated, not random brown rectangles. Exact agriculture, historical references and asset mix are design options until the relevant task.

## 4. Water, bridges and fords

Explicitly separate water depth/support from visual bank feathering; a blue/green pixel is not a depth measurement. Define river channel, shallow margins/ford geometry and deep region using world-space data. Land and valid intact bridge support at each contact sample override underlying water **only at that supported location**, not for an entire river or tank near a deck. A ford is a defined shallow route spanning the crossing; do not make all river water fordable. Bridge entries must connect to land/roads; test the entire vehicle clearance and crossing from both sides, including diagonal bridges, reverse, turning/edge approaches.

Resolve support per relevant tank footprint/track sample, with a declared threshold/dwell rule for partial immersion and a clear precedence (supporting deck, land/wadeable water, unsupported deep water). Avoid instant sinking because a visual shadow or barrel protrudes. Equally, avoid a center-point loophole where most of the hull is in deep water but remains drivable. Exact threshold, time to sink and degree of slowed movement are routine tuning proposals for Phase 2; expose values, test transitions and report them. Once a normal tank sinks it stops driving/shooting as the vehicle state requires; no spontaneous revival on cache eviction. Provide deterministic reset/recovery in the proving ground. Live mission recovery/death rules remain open. Bridge destruction is later; don't bake in an invulnerable water override that survives loss of deck.

## 5. Ground changes (Phase 4 target)

Represent actual swept left/right track paths and broader crushing footprint where the mechanic needs it. Interpolate samples along translation and turns; include pivot skid when meaningful, reverse direction, and narrow routes. Do not deposit tracks while stationary with no movement/rotation, across blocked movement, over water as if it were mud, or merely because player presses throttle. Use small art/decal overlays or a bounded sparse raster/grid of logical material modifications local to changed chunks. Choose resolution with tests: two distinguishable track bands, no gaps at speed or across signed chunk boundaries, cropped rows remain visible outside swept area.

Use crop field polygons plus coarse damage/flattening masks, not a separate simulated entity per stalk. Show crushed rows and disturbed soil, not only a generic dust effect. Restrict processing to affected areas and avoid an unbounded list of every frame's track stamps; merge/compact dirty cells as appropriate. Mud track state and crop state may have different longevity. Crop damage survives revisits during the session; track lifetime (including whether dry traces fade) should be explicit and testable. Do not erase changes solely because a raster cache is retired. Save/resume across restarts, weather and regrowth remain separate decisions.

See [PROVING-GROUND.md](PROVING-GROUND.md) for direct tests and [DESTRUCTION.md](DESTRUCTION.md) for object and terrain change coordination.
