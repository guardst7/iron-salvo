# Iron Salvo — World-first development roadmap

**Status: Planning only.** The owner set the order for map objects. Other work remains a proposal, with scope and acceptance criteria chosen when assigned. The earlier proving-ground assignment remains stopped. [Design baseline](../DESIGN.md) · [Task record](../TASK.md)

## Map object sequence

1. Migrate River Farms to shared object definitions and placements. Verify the map looks the same with before-and-after captures.
2. Verify solid contact with selected intact River Farms objects. Confirm that the tank stops against a barn and a differently shaped fixture and can reverse away.
3. Design the first damage family after solid contact works. Compare visible responses to ramming and shooting, then extend the system by object family.

See the [map object design and phased plan](MAP-OBJECTS.md) for the data design, focused verification, and optional owner playtests.

## Terrain resistance and proposed follow-ons

1. Firm road and grass handling is implemented in River Farms and verified in Brave with the existing artwork.
2. Extend the same material lookup to additional surfaces such as mud, then verify bridge support and unsupported deep water. Give shallow fords a separate crossing test.
3. Introduce crops as a layer over soil and fences as physical objects when those slices are assigned. Tree destruction remains an optional later object family.

The first slice has its own measurable road, grass, and mixed-surface checks. [Terrain design and verification plan](TERRAIN.md#first-playable-slice--firm-road-and-grass)

## Field Repair Post, exploration, and recovery

The western River Farms outpost and new-game spawn are in place. First prove shared Allied sight, full-detail last-seen scenery, and the two independent settings. Review that result with the owner before adding the Allied roster and timed vehicle switching. Use that roster for player-driven recovery and prove a complete heavy tank tow on dry ground before adding light recovery. [Exploration and vehicle switching plan](EXPLORATION-AND-VEHICLE-SWITCHING.md) · [Field Repair Post plan](FIELD-REPAIR-POST.md)

## Final performance pass

The owner deferred performance tuning until the end of gameplay development so it can cover the full game in one pass. For current playtests, the owner plays with **Require Exploration** and **Fog of War** off.

The final pass includes the reported driving jitter with exploration or fog enabled. Compare slow frames along the same route for all four settings combinations. Separate time spent preparing terrain chunks, updating visibility, and drawing live or remembered scenery before choosing a fix.

## On-foot crew and demolition

Proposed sequence for a future assignment. [Owner's design vision](../DESIGN.md#on-foot-crew-and-timed-charges)

1. Add voluntary exit, on-foot movement, and boarding of reachable vehicles. Reuse the same crew state for vehicle switching and for continuing after a wreck. Verify the player can exit, walk, and reboard while the parked vehicle stays in place.
2. Add crew vulnerability while dismounted. Verify that shell impacts, small-arms hits, and contact with a moving vehicle each pose a serious risk on foot. Test these rules in controlled scenarios as the relevant combat systems become available.
3. Add timed charge placement near eligible map objects. Verify that a charge can be placed on foot, counts down after the driver moves away or reboards, and applies damage through the existing bridge, vehicle, and building systems. Exercise one object from each family before broadening coverage.

## Other proposed work

| Candidate work | Possible scope | Example verification |
|---|---|---|
| **Existing visual and movement foundation** | Task 001, overhead corrections, separate maps, chunk preload, River Farms expansion. Existing renderer/art/configuration retained. | Current repo records direct motion/camera/control/cache tests; owner overall aesthetic approval still pending, northwest task status needs reconciliation. No need to start over. |
| **Tank tracks and deformable crops/ground** | Sparse track and crop-state updates along actual swept tank contact, mud rut visual feedback; scalable field overlays and persistent-in-session changes. | Station E; test pivot/reverse, signed chunk seams, blocked path, eviction/re-entry, reset, performance. No per-plant physics. |
| **Integrate and enrich French-inspired countryside** | Migrate proven mechanics through River Farms map data, classify roads and lanes, improve narrow tracks/road scale, crop layouts, farms/hedgerows, crossings, additional overhead period-appropriate props (windmill/water tower candidates), art consistency and pose/footprint alignment. Do not remake whole map or mass-produce new assets before proven. | Station F: real routes, meaningful terrain and object families, visually cohesive landscape, bounded cache, both cameras and controls. Owner visual review before treating aesthetic target as met. |
| **Tank and weapon systems** | Build from the first damage experiments. Explore armor, ammunition, reload, and inert defensive targets if assigned. | Station G covers repeatable tests against passive targets. |
| **Living world (optional scoped work)** | Non-hostile wildlife/livestock, ambient activities, sounds, environmental animation if chosen. Keep separately togglable/testable and economical on mobile. | Prove ambient actors do not alter already accepted core world behavior unexpectedly; retain enemy-free mode. |
| **Review before hostile AI** | A candidate review of the world interactions the owner wants in place before starting opponents. | The owner chooses the criteria and authorizes AI work separately. |
| **Military AI** | Candidate enemies include tanks, pillboxes, infantry and defensive positions. Use the existing traversal/contact/damage rules; add navigation, perception, behavior and balance only with an approved design. Provide enemy-free proving ground permanently. | Verify agents respect the same obstacles, crossings, damaged/traversability logic and combat rules; isolated AI tests, then integrated scenarios. |
| **Objectives, logistics and engineering** | Brainstormed map-traversal/fort assault, capture/defend, supply, repairs, construction and strategy. Exact scope, factions, missions, resources and progression owner-selected later. Can be separately sequenced as design requires. | Approved objectives and victory/failure rules measured in a playable scenario. No assumption of Bolo's exact gameplay or assets. |

## Considerations for assigned work

- Every phase retains true-overhead artwork, north-up/hull-up camera, desktop input, portrait and landscape overlays and state continuity. Document render/collision/visual evidence.
- Keep single-player offline PWA constraints in mind from the start: local assets, no runtime service dependency. Installation/offline and release packaging have their own explicit authorized milestones; schedule a real device performance and installability checkpoint before any release claim, not only after combat is implemented.
- For experiments involving changed scenery, decide what should persist when the player leaves and returns. Save/resume, multiplayer, online services and editors are separate decisions.
- Continue ordinary tuning in scope. Do not invent a global token/agent cap. An authorized swarm can work on independent pieces with lead integration; avoid duplicate source reviews, testing or artwork generation. If an essential assumption fails, stop dependent work; report precise evidence and choices.
- Each phase exit: record tests/results/limitations/affected files and exact next recommended assignment in TASK/HANDOFF. Phases may be split into smaller vertical slices; do not automatically start a later phase. No requirement for owner supervision of routine implementation details.

See [WORLD-SIMULATION.md](WORLD-SIMULATION.md), [TERRAIN.md](TERRAIN.md), [DESTRUCTION.md](DESTRUCTION.md), [PROVING-GROUND.md](PROVING-GROUND.md).
