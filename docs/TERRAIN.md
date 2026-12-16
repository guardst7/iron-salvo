# Iron Salvo — Vehicle handling, terrain and traversal

**Status.** Firm road versus grass is implemented and verified in desktop Brave. The owner identified terrain resistance as a gameplay priority. The later mud, water, and crop slices remain proposals. [Design baseline](../DESIGN.md) · [Task record](../TASK.md) · [Roadmap](ROADMAP.md)

## First playable slice — Firm road and grass

The player should gain pace and steering response by staying on the road, while a shortcut across grass remains viable. Reuse River Farms' existing artwork and terrain geometry. Start with two handling profiles. Grass represents off-road ground for this comparison. Treat current road and traffic-ready yards as firm. Leave existing painted patches with other meanings for later classification, especially dirt that could represent a yard or cultivated soil.

| Handling rate | Road and lane | Firm yard | Grass |
|---|---:|---:|---:|
| Forward and reverse speed limit | 1.057 | 1.00 | 0.70 |
| Acceleration | 1.00 | 1.00 | 0.62 |
| Braking rate | 1.00 | 1.00 | 0.90 |
| Hull turn rate | 1.00 | 1.00 | 0.85 |

These multipliers apply to the base rates in `config.js`. The tank reaches 168 units per second with all samples on the road and 111.3 with all samples on grass. Firm yards retain the 159-unit baseline. The road and grass speed limits were adjusted after the owner asked for a clearer difference and more driving room. Acceleration, braking, turning, and turret aim retain their previous tuning.

### Surface lookup and movement

1. Expose a small world-coordinate material query from the battlefield's existing road, lane, and yard geometry. Reuse the resolved road path around the bridge and share the visible travel widths with rendering. The River Farms main road is 73 units wide, matching its existing placement clearance. Lanes are 29 units wide. Use explicit physical material tags for new polygons when needed. Use grass as the land fallback. A dedicated geometry hit-test context keeps the answer independent of camera, zoom, painted pixels, and terrain chunk availability.
2. Query six positions under the current hull, with three samples along each track at the front, middle, and rear. Convert the hull-local positions using its world heading. Average the sampled multipliers across the tracks. Both surfaces contribute at a boundary or when a lane is narrower than the track spacing. Samples on existing bridge decks or the river retain the current handling rates using the authored geometry. Physical support and sinking belong to the water step.
3. Resolve handling once per movement update. Apply the blended limit to the throttle target and approach it using the blended acceleration or braking rate. If the tank enters a lower-speed surface faster than its target, ease it down using braking so the crossing feels continuous. Scale the intended turn, then send the proposed pose through the existing solid-contact path. Impact severity follows actual approach speed. Terrain profiles apply only on opted-in maps, and other maps use the current tuning.

### Acceptance checks in Brave

| Check | Evidence |
|---|---|
| Comparable road and grass runs | Use a near-straight segment such as the west approach near `(-900, 1210)` and parallel open grass. Hold equal throttle from rest and record time to 80, distance, and settled speed. Expect the grass run to reach 80 at least 0.12 seconds later and top out at 111.3 compared with 168 on road. |
| Turning and braking | Compare stationary hull angle changes for equal held steering time on both materials. For the proposed tuning, expect grass to yield 80% to 90% of the road angle change. Compare stopping distance from 80 world units per second and check that stopping takes farther on grass. Exercise reversing on a clear section. Confirm that turret aiming remains independent of hull turning and camera mode. |
| Surface transition | Verify full speed on the main road at the center and at a 12-unit offset on the checked straight section. Drive across a road edge and along a narrow lane with mixed surfaces. Capture sample counts and speed over time, then verify the same material readings after switching camera mode. |
| Existing gameplay | Run the normal contact path against a building and an existing movable prop, including backing away. Observe a matched before-and-after view of River Farms. Record any change in impact behavior due to the new approach speeds. |

Reuse the existing Brave harness with a short repeatable route and a compact pose/time trace. Capture a matched static view and a representative crossing. The first slice can be evaluated entirely with existing assets.

The clear forward runs used adjacent routes beginning near `(-870, 1209)` and `(-870, 1320)`. Brave measured 168 on road and 111.3 on grass, with reverse limits of 96.2 and 63.7. A second road run at `y=1197` retained all six road samples and full speed. A narrow lane near `(897, 1740)` returned three road samples and a blended speed multiplier of about 0.878. Crossing the road edge remained gradual, and camera changes kept the same mixed reading. [Measurements](../evidence/road-width/handling/browser-results.json) · [Offset driving capture](../evidence/road-width/handling/road-offset.png)

### Follow-on order

1. Tune another land profile such as mud or loose soil when River Farms has a readable area to test it on.
2. Add water depth and bridge support using the existing river and bridge geometry. Test a complete deck crossing and a deliberate unsupported deep-water entry before adding a ford. Test a shallow ford as its own marked corridor with reduced speed and support.
3. Add crops as a layer over the ground material. Soil affects track handling, while crop density can add drag and the traveled path can flatten stalks. Add fences through the object contact system. An authored fence type can bend, break, or stop a tank based on its footprint and strength.

Crop art, fence damage, and tree destruction can follow when assigned. Road-versus-grass handling has a complete test without those assets.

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

River Farms' main road is 73 world units wide, its lanes are 29, and the tank's physical hull is 61. This gives the main road room for steering while preserving narrow farm lanes. These dimensions are in game units. Through roads, village streets, farm tracks and footpaths can have distinct widths and surfaces. Use visible clearance around corners and bridge entrances when tuning those routes.

Author connected road centerlines with width, shoulders/verges and surface classification; use consistent geometry in validation and physics. Keep roof/props out of road travel corridors except intentional barriers. Use crop polygons and row orientation, farm geometry and hedgerows appropriate to the proposed French countryside. Corn is one requested example; other crops may be considered. The world should read as cultivated, not random brown rectangles. Exact agriculture, historical references and asset mix are design options until the relevant task.

### River Farms pilot — Tractor-width two-track trail

The pilot converts the grass-bordered lower-west field spur from `(-2510, 1210)` on the main road to `(-2210, 1520)`. The first candidate with an exact straight near both tractors runs through the existing West Farm dirt yard. Its baseline showed that the yard would obscure the grassy center. The selected spur has a gentle curve, clear verges, and a road junction. A short aligned pass on its curve isolates the centered and offset handling effects. [First candidate](../evidence/farm-trail/baseline/west-farm.png) · [Selected route before conversion](../evidence/farm-trail/lower-west-baseline/spur-bend.png) · [Pilot at gameplay zoom](../evidence/farm-trail/verified/spur-bend.png)

Use the rear tires of the intact West Farm tractor sprites to set the proportions. At the placed sprite widths of 38 and 43 world units, the opaque rear tire bands measure approximately **25.8 units center-to-center and 8.7 units wide** on the red tractor, and **30.4 units center-to-center and 9.5 units wide** on the green tractor. These are estimates from a horizontal row through the exposed tread in each sprite. Start with **28 units between rut centers** and **9 units per rut**, leaving **19 units of grass** between the nominal dirt edges and spanning **37 units** overall. Verify those proportions with both tractors at gameplay zoom. [Red tractor](../assets/red-tractor.png) · [Green tractor](../assets/green-tractor.png) · [Map placements](../maps/river-farms.js)

#### Implementation sequence

1. **Capture the baseline.** Record the pilot route at gameplay zoom, including the junction and bend. Record the current object placements and an unaffected view for comparison. Confirm there is room for a straight drive and an offset pass without moving scenery.
2. **Render the pilot.** Give the route its own map entry with a centerline, paired rut geometry, width, and local bounds. Build the two offset paths once during battlefield composition. Retain the original centerline and clearance for scenery placement. Remove the pilot's old full-width dirt stroke from the visual and handling lanes. Paint the two ruts using the existing dirt texture and a restrained feather through the existing terrain cache. Let the main road join cover both rut entrances naturally. Reuse existing artwork and dependencies.
3. **Share the rut geometry with handling.** Count the nominal dirt strokes as firm lane where a track sample contacts them. The grassy center and verges use the underlying ground material. Reuse the six-sample blend and existing surface precedence. Keep the lookup bounded to the pilot area. The tank's track sample lines are about 44 units apart, so on a straight centered pass they can straddle both ruts and read grass. An offset pass can put one tank track in a rut and get partial firm-ground handling. Treat that as the expected result of tractor-sized ruts.
4. **Verify in desktop Brave and review.** Save matched screenshots and a short trace of movement and track readings. Update TASK and HANDOFF with the outcome after the pilot. Use the evidence and the owner's visual feedback to decide whether to propose additional suitable spurs. The pilot covers a static trail and its handling. New vehicle behavior, dynamic rut creation, terrain retuning, and wider rollout are separate work.

#### Pilot verification

| Check | Direct evidence |
|---|---|
| Readability and scale | At normal gameplay zoom, compare before and after on the straight, bend, and main-road junction. Both ruts should be distinct, follow the curve smoothly, and leave a readable grassy center. Compare the dirt ribbons with both tractor sprites at the same scale. Drive through in both camera modes to check the trail remains fixed in world space. |
| Material matches the trail | Probe both dirt centers, the grass center, and the outside verge at representative straight and curved points. Confirm road material through the junction. On a clear aligned straight, check a centered pose at zero rut samples and an offset pose at three rut samples. With current tuning those poses give forward targets of 111.3 and 139.65 world units per second. |
| Movement follows contact | Use normal driving input for centered, offset, and road-to-rut passes. Record position, speed, and sample counts over time, checking for continuous speed changes. Use a matched input window and compare measured displacement if the spur is too short to reach the target speeds. |
| Map regression | Compare all existing placement records and an unaffected screenshot against the captured baseline. Recheck the existing full-road and open-grass runs against recorded handling values. |

Desktop Brave measured 47.5 units of travel centered and 61.6 units offset over the same 0.783-second drive. The recorded end speeds were 111.3 and 139.65 units per second. The offset pass yielded the same three firm samples in both camera modes. The junction transitioned from six road samples to two rut samples on the fixed-heading drive. The unchanged spawn view and all 13,259 placement records matched the baseline. Current visual approval remains with the owner. [Measurements](../evidence/farm-trail/verified/browser-results.json) · [Heading-up screenshot](../evidence/farm-trail/verified/spur-hull-camera.png)

### Two-track trail rollout

The owner clarified that the conversion should cover multiple trails and reported that the lower-west spur was hard to find. The rollout uses the same tractor dimensions on two routes near spawn. Each trail uses its existing centerline for placement clearance. Terrain rendering and handling share the two offset paths derived from that centerline.

| Route | Where to find it in north-up view |
|---|---|
| Starting farm | The ruts beside the tank on its right at spawn curve south along the west side of the river. They start off the main road before the first bridge. [Spawn view](../evidence/farm-trail-rollout/verified/desktop-north.png) |
| East of the first bridge | Cross the bridge heading east and look for the first pair of ruts turning left between the stone house and corrugated shed. [East-bank view](../evidence/farm-trail-rollout/verified/east-bridge-trail.png) |
| Lower-west field spur | Follow the road southwest from West Farm. The ruts branch east from the road at `(-2510, 1210)`. [Junction view](../evidence/farm-trail/verified/spur-junction.png) |

Desktop Brave confirmed the dirt and grass probes on both new routes. The existing 13,259 placement records and the comparison screenshots away from the rollout matched the pre-rollout baseline. The owner approved the current trail appearance and deferred making the ruts a little messier to a later tuning pass. [Verification](../evidence/farm-trail-rollout/verified/browser-results.json)

## 4. Water, bridges and fords

Explicitly separate water depth/support from visual bank feathering; a blue/green pixel is not a depth measurement. Define river channel, shallow margins/ford geometry and deep region using world-space data. Land and valid intact bridge support at each contact sample override underlying water **only at that supported location**, not for an entire river or tank near a deck. A ford is a defined shallow route spanning the crossing; do not make all river water fordable. Bridge entries must connect to land/roads; test the entire vehicle clearance and crossing from both sides, including diagonal bridges, reverse, turning/edge approaches.

Resolve support per relevant tank footprint/track sample, with a declared threshold/dwell rule for partial immersion and a clear precedence (supporting deck, land/wadeable water, unsupported deep water). Avoid instant sinking because a visual shadow or barrel protrudes. Equally, avoid a center-point loophole where most of the hull is in deep water but remains drivable. Exact threshold, time to sink and degree of slowed movement are routine tuning proposals for Phase 2; expose values, test transitions and report them. Once a normal tank sinks it stops driving/shooting as the vehicle state requires; no spontaneous revival on cache eviction. Provide deterministic reset/recovery in the proving ground. Live mission recovery/death rules remain open. Bridge destruction is later; don't bake in an invulnerable water override that survives loss of deck.

## 5. Ground changes (Phase 4 target)

Represent actual swept left/right track paths and broader crushing footprint where the mechanic needs it. Interpolate samples along translation and turns; include pivot skid when meaningful, reverse direction, and narrow routes. Do not deposit tracks while stationary with no movement/rotation, across blocked movement, over water as if it were mud, or merely because player presses throttle. Use small art/decal overlays or a bounded sparse raster/grid of logical material modifications local to changed chunks. Choose resolution with tests: two distinguishable track bands, no gaps at speed or across signed chunk boundaries, cropped rows remain visible outside swept area.

Use crop field polygons plus coarse damage/flattening masks, not a separate simulated entity per stalk. Show crushed rows and disturbed soil, not only a generic dust effect. Restrict processing to affected areas and avoid an unbounded list of every frame's track stamps; merge/compact dirty cells as appropriate. Mud track state and crop state may have different longevity. Crop damage survives revisits during the session; track lifetime (including whether dry traces fade) should be explicit and testable. Do not erase changes solely because a raster cache is retired. Save/resume across restarts, weather and regrowth remain separate decisions.

See [PROVING-GROUND.md](PROVING-GROUND.md) for direct tests and [DESTRUCTION.md](DESTRUCTION.md) for object and terrain change coordination.
