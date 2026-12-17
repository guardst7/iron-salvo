# River Farms Field Repair Post

The Allied squadron has just moved inland. Its repair post is a pair of canvas tents, a parked maintenance truck, recovery vehicles, and a firm work area. This plan covers the new-game spawn and land-wreck recovery. Fuel logistics, enemy installations, and mission design are later assignments.

## Site and spawn

The owner confirmed the west-side candidate shown in the existing River Farms captures. The exact placement still needs an in-engine clearance check. [West road and clearings](../evidence/farm-trail/lower-west-baseline/spur-junction.png)

Start the survey on the far-west side of River Farms. The existing dirt area southwest of West Farm, in the vicinity of x −3170 to −2250 and y 950 to 1750, is a candidate search area. Its dirt outline overlaps authored scenery and does not establish a usable clearing. Check the northwest approach as a second option if the first area fails. Inspect both actual placement footprints and gameplay-scale north-up views before choosing a coordinate.

Choose an existing open patch with dry, firm ground, a connection to the western road network, and room for a heavy rig to enter hitched, turn, and unload. Lay out the entrance, two pull-through recovery parking positions, a drop-off and service bay, and the player start facing the exit. Put tents and the service truck off the travel lanes. Verify the combined rig can maneuver with the service truck parked. Use original true-overhead artwork. Start a fresh game or full restart at the post once the route and spawn pass verification. A tow arrival uses the service bay and preserves the current run.

The main entrance and motor-pool exit each have a compact corrugated-roof sentry booth beside a striped boom. Each boom rises for approaching vehicles from either direction and comes down when its entrance is clear. The stacked sandbag wall leaves a west-side vehicle aisle and an undeveloped southern yard for expansion.

The back wall moved 210 world units west and the camp, motor pool, and spawn moved 120 units west. The firm-ground aisle connects the main checkpoint to the motor pool. The motor-pool gate is in the south wall, with a dirt approach that bends east toward the west road. Sandbags close the former opening in the east wall.

## After a wreck

1. Offer nearby usable, unoccupied vehicles that the driver can reach by a short, safe walk to a boarding point. Let the player choose if several qualify. Reuse the timed automatic transfer, with walking time based on the actual clear route.
2. Offer **Tow to Field Repair Post** when a compatible rig can reach the wreck and return with it. Show the estimated wait and travel time before dispatch. The player can choose a nearby replacement or request the original vehicle back.
3. Dispatch the rig from its actual parking position. It drives to a clear hookup pose, attaches the original wreck, and draws it back over the map at towing speed. The player can follow the rig with the camera. Show the current stage during travel, hookup, return, and service.
4. At the post, unload in the service bay. The maintenance crew repairs the recovered vehicle, then returns control to the player in that vehicle. All other vehicle positions, damage to the map, and crossing states remain part of the same run.

## Towing rules

- Prove the heavy recovery vehicle first with the starting tank. Add a light wrecker for civilian cars and tractors once that same workflow works. Assign civilian cargo vehicles by capacity and let a heavy rig handle lighter loads when available. Exact ratings are tuning decisions.
- Use a small network of existing roads and bridges, with bounded local approaches at the wreck and the post. Evaluate outbound and loaded return separately. Check combined width, turn clearance, solid footprints, and real bridge support. Start with dry hookups and routes on firm ground or supported bridge decks.
- Require a stationary wreck with fire and any ongoing explosion sequence finished before hookup. Queue one recovery at a time for the first release. Track the same wreck through hookup, towing, unloading, and repair so collision and rendering agree on its position.
- If the route changes during the job, stop on safe ground and try a valid alternate route. If none exists, report the blockage and keep the rig and wreck in their actual positions. Before dispatch, explain any unavailable tow and retain other eligible choices and the existing restart option. A wreck with neither a tow route nor a reachable replacement remains a design gap for guaranteed same-run continuation. Keep existing sinking recovery in place while submerged extraction is outside this slice.

## Service at the post

Use a dedicated, timed post service for recovered wrecks. Its starting proposal is to restore the original vehicle to working condition and clear its wreck and damage visuals once repair finishes. Keep the existing 3.5-second mobile repair for operable, non-burning vehicles. A disabled or missing maintenance truck must never leave a dispatched job with no completion path. For the first slice, the post's service capability belongs to the station, with the parked truck representing the repair crew's equipment. Dependence on a driveable truck and repair supplies is a later design choice.

## Building-repair truck

Two Army engineer trucks start at the post. One is parked on the east side between the workshop and tent pad. The spare is at the west end of the southern motor pool. Stop alongside collapsed rubble once the fire is out. Press **R** or tap **Repair…** and stay stopped for six seconds. Moving the truck or blocking the restored footprint interrupts work. On completion the building's original artwork and solid footprint return together. The first implementation covers collapsed buildings and tents with existing damage profiles. The vehicle maintenance truck continues to service vehicles.

## Implementation and acceptance

| Order | Work | Direct check |
|---|---|---|
| 1 | Survey the western site and reserve the recovery maneuvering area. | Check the entrance, loop, and bay against map objects and the planned full rig footprint. Demonstrate a dry road approach. |
| 2 | Build the post and change the fresh-run spawn. Stage Jeeps, support vehicles, vehicles under repair, and parked light and heavy recovery rigs. | Inspect gameplay captures at intended scale in both cameras and mobile layouts. Drive out from a fresh spawn. Verify that tents ignite, are destroyed, and fail under fewer equivalent hits than a house. Obtain owner visual approval before step 3. |
| 3 | Deliver one heavy tank recovery with repair. | Wreck the tank, dispatch the rig, observe both legs and hookup, and measure both vehicles moving together back to the bay. Verify timed repair restores control in the same vehicle and previously changed world state survives. |
| 4 | Add light recovery and harden route and boarding choices. | Tow a civilian vehicle with the light rig. Verify a tank is assigned to the heavy rig, a reachable replacement can be boarded, a blocked return is rejected or rerouted, and a newly blocked route stops safely. Verify touch access and state continuity when changing camera or orientation. |

Exact site and facing, tow speeds, hookup and repair durations, and the walking cutoff remain provisional until the first route and playtest. Review whether the elapsed tow is a meaningful penalty at actual River Farms distances before settling the timing.
