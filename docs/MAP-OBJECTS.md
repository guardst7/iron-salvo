# Iron Salvo — Map object design and phased plan

The owner set the development order for map objects. First verify River Farms looks the same under the shared object system. Then verify solid contact on River Farms. Design destruction once contact works. The implementation details below are proposed for future assignments. [Task record](../TASK.md)

## Shared object design

| Record | What it describes |
|---|---|
| Object type | A reusable definition such as a barn, fence, or tractor. It identifies the existing sprite and its drawing defaults. A solid type can also define a physical footprint in object-local coordinates. |
| Map instance | A stable identity within its map, a type reference, world position, orientation, and existing size or visual overrides. Give authored solids explicit IDs. Preserve existing seeded scenery generation and assign stable generated IDs when an interaction needs them. |
| Current state | Initially each object uses its intact definition. Later an affected instance can store its own changed state. A state can select artwork, a footprint, and effect anchors. Untouched instances share type defaults. |

Adapt the existing map data in small batches. Resolve authored and generated object placements into the same drawing data while preserving sprite keys, scale, pivots, shadows, draw order, placement checks, and seeded generation. Keep roads, waterways, and ground painting in their existing layers. Use one world placement per object for both drawing and collision.

The physical footprint follows the object's world position and orientation. Roof overhangs, shadows, and canopies can extend beyond it. Enable contact explicitly on selected instances. Use a local query over those footprints so each movement update considers nearby obstacles. Instance identity and collision must survive chunk eviction and camera changes.

River Farms enables contact at the map level for its building types. A building's default footprint scales with its placed sprite dimensions and anchor. Buildings with wings use multiple rectangles that share one object identity. The starting barn keeps its tested footprint override. The starting tractor uses an explicit instance footprint.

Reuse the current Canvas renderer, map catalog, and chunk pipeline. Keep runtime object state independent of map definitions and cached pixels. If later damage changes a baked sprite or shadow, either draw that changing visual dynamically or invalidate the affected rendered area. Choose when the first damage family needs it.

## Development phases

| Phase | Work | Evidence before moving on |
|---|---|---|
| **1. Shared objects and visual parity** | Capture the current River Farms launch and representative views. Introduce type and instance records and route existing objects through them. Verify a representative mix first, then finish the agreed migration through the same path. | Compare before and after in the same browser at matched world positions, headings, viewport, and zoom. Include the spawn, a building-heavy area, and a view with generated vegetation or small props. Compare placements, scale, shadows, and draw order. Use an image diff where captures are repeatable and inspect differences. Verify direct launch and normal driving. River Farms should look the same. |
| **2. Solid contact on River Farms** | Enable contact for a reachable barn and a second fixture with a different footprint, such as a fence segment. Check translation and rotation of the tank hull against nearby footprints. Stop the tank at contact and allow it to back away. Objects stay intact. | Use normal driving input and record tank pose, fixture identity, and gap or overlap against a tolerance declared before testing. Cover straight and angled approaches, reversing away, pivoting at a corner, and a thin-obstacle crossing attempt. Check a nearby decorative object stays passable and contact is consistent on return. Capture the actual contact view. |
| **3. Design and prove the first damage family** | After contact is verified, define one barn's cause-specific changes. Choose what a ram and a shot do, which stages need new overhead art, and which change passability. Fire or similar animation can be included if the selected behavior calls for it. | Reset between approaches and compare ramming and shooting. If damage opens a gap, drive through it and check the remaining walls still block. Inspect the changed art and footprint after returning to the area if persistence is in scope. |
| **4. Extend by object family** | Use the same system for a tree, tractor, or another chosen type. Define responses such as a fallen tree or crushed equipment. Add shared fields when a concrete case needs them. | Observe the new family's distinct response and verify its artwork and footprint agree. Recheck the accepted barn behavior. |

## Testing with limited compute

- Reuse the existing Chromium harness, artwork, and local launch path. Save one comparable set of visual baselines. During implementation, run focused checks for the area that changed. Run the relevant existing browser regressions at integration and investigate any failures.
- Use small geometry checks for corner rotation and thin obstacles. Use a short real-input route in River Farms to verify gameplay uses that geometry. An isolated fixture is optional if a specific scenario is impractical on the map.
- Save paired representative captures, measured contact results, and repeatable routes. Measure cache or frame behavior when a change touches those paths or a regression is observed.
- The owner can optionally drive the route after the agent's checks. Try a head-on approach, back away, and turn near a corner. The landmark and maneuver help reproduce an invisible gap, clipping, sticking, or a stop that feels wrong. A later playtest can compare how clearly the damage variants read. The agent runs and records routine verification.

See [Testing](TESTING.md) and [Destruction](DESTRUCTION.md). River traversal, crop damage, and enemies have their own future scope decisions.
