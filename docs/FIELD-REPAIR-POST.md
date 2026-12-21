# River Farms Field Repair Post

The Allied squadron has just moved inland. Its repair post is a pair of canvas tents, a parked maintenance truck, recovery vehicles, and a firm work area. This plan covers the new-game spawn and land-wreck recovery. Fuel logistics, enemy installations, and mission design are later assignments.

## Site and spawn

The owner confirmed the west-side candidate shown in the existing River Farms captures. The exact placement still needs an in-engine clearance check. [West road and clearings](../evidence/farm-trail/lower-west-baseline/spur-junction.png)

Start the survey on the far-west side of River Farms. The existing dirt area southwest of West Farm, in the vicinity of x −3170 to −2250 and y 950 to 1750, is a candidate search area. Its dirt outline overlaps authored scenery and does not establish a usable clearing. Check the northwest approach as a second option if the first area fails. Inspect both actual placement footprints and gameplay-scale north-up views before choosing a coordinate.

Choose an existing open patch with dry, firm ground, a connection to the western road network, and room for a heavy rig to enter hitched, turn, and unload. Lay out the entrance, two pull-through recovery parking positions, a drop-off and service bay, and the player start facing the exit. Put tents and the service truck off the travel lanes. Verify the combined rig can maneuver with the service truck parked. Use original true-overhead artwork. Start a fresh game or full restart at the post once the route and spawn pass verification. A tow arrival uses the service bay and preserves the current run.

The main entrance and south-wall gate each have a compact corrugated-roof sentry booth beside a striped boom. Each boom rises for approaching vehicles and the driver on foot from either direction and comes down when its entrance is clear. During vehicle switching the driver can plan a route through a closed boom and wait for it to clear if needed. The south wall now encloses the fuel depot and its access apron; the gate opens directly onto the marked depot bay approach.

The back wall moved 210 world units west and the camp, motor pool, and spawn moved 120 units west. The firm-ground aisle connects the main checkpoint to the motor pool. The south-wall gate is aligned with the firm-ground fuel depot approach. Sandbags close the former opening in the east wall. Recovery practice rigs are staged outside the extended south wall, southwest of the gate.

## Player-driven recovery

Tow bars stay attached to parked vehicles when control changes. One recovery rig can tow another with its own load attached. The first rig drives the train. [Tow train rules and plan](TOW-CONNECTIONS.md)

1. **Take control of the recovery rig.** When the player's tank is disabled on land, offer **Drive recovery rig** as a shortcut to compatible vehicles in the [Allied roster](EXPLORATION-AND-VEHICLE-SWITCHING.md). Select an eligible rig and confirm. The driver's run starts at the disabled tank and control switches to the rig at its actual position, whether parked at the post or elsewhere. The disabled tank stays at its exact position and heading. The general switch menu and restart remain available.
2. **Winch and attach.** Stop with the rear winch in reach of either end of a parked vehicle. Press **T** once. If the vehicle is already close enough, attach the bar immediately. Otherwise the parked rig pulls it in on the cable and automatically attaches the short bar at hookup range. Both rigs have 400 world units of cable reach. Winching stops on an obstruction or when the player releases the line. A diagonal hookup is valid if the connection clears both vehicles. Either recovery vehicle can tow an unoccupied driveable vehicle, running or disabled. The vehicle must be stationary, on land, and clear of fire or ongoing explosions. A vehicle bogged in mud can be winched out. Towing alone does not change possession.
3. **Drive the loaded return.** Draw a visible connection and physically move the same tank behind the rig. The wreck retains its collision footprint and follows through turns. Reduce acceleration and speed under load. The player chooses the route; normal collision and bounds checks still apply. Do not block towing based on river, ford, or bridge-water support. The recovery vehicle's existing water-depth behavior determines whether it crosses or sinks, and the towed vehicle follows. The player can adjust the approach or stop and detach, leaving the tank where it is for another hookup. The barriers must stay raised until the trailing tank clears them. The outbound drive and slower return are the penalty.
4. **Drop off for repair.** Stop with the entire wreck in a clearly marked service bay and choose **Drop off for repair**. The bay detaches the tank and starts a visible service timer. When service finishes, offer **Board repaired tank**. Resume control of the same tank facing a usable exit while the recovery rig stays where the player left it.

### Boundaries and failure handling

- The marked service bay inside the south gate fits the heavy rig and the medium tank. Use each towing vehicle and load's actual footprints to check clearance. Both recovery vehicles share the same hookup rules.
- Reuse the map's solid contact and bounds systems for both bodies. Check every movement of the loaded pair, including rotation. **Owner direction:** Do not add a tow-specific water/deck restriction. Let the recovery vehicle's existing water-depth behavior govern a tow through fords and rivers; the load follows it. The player will test the scenarios. Existing sinking recovery remains available for submerged vehicles.
- A burning or inaccessible wreck stays where it is. The player can wait for the fire to go out, change routes, or detach from a bad approach. If the rig is unavailable, explain why and retain the restart option. If the rig itself is disabled during a tow, release the load at its last valid position and offer any eligible replacement rig within the implemented fleet. There is no guaranteed same-run rescue when no compatible rig or usable route remains.
- Free walking, tree winching, submerged extraction, and automated dispatch are outside this Phase 2 plan. Tow distance, speed limits, attachment range, and service duration are playtest values. Start with a short service timer and tune it after timing actual trips near and farther from the post.

## Service at the post

The station provides timed service even if the parked maintenance truck is unavailable. On completion, restore the original vehicle's operability and clear its wreck and damage visuals. Preserve other vehicle positions, building damage, bridges, and the rest of the current run. The existing 3.5-second mobile repair still services operable, non-burning vehicles. Repair supplies are a later design choice.

The first service bay is marked just inside the south gate. Approach from the south and pull north until the whole vehicle is in the outline. Use **T** or the recovery action button to winch, attach the short bar, or detach. Use **Y** or **Drop off for repair** after stopping in the bay. Service lasts eight seconds, after which **Board repaired vehicle** starts the short boarding action.

Any active, damaged, non-burning vehicle can also repair itself directly in the bay. Stop with its full footprint inside the outline and use **R** or tap/click **Repair vehicle**. The eight-second timer appears in the service panel. Stay stopped inside the outline; leaving the bay or moving interrupts service. The driver remains in the same vehicle when repair completes. This works for Jeeps, tanks, trucks, and other driveable vehicles without a recovery rig.

The attached bar can push the load when reversing. The pair can fold during a sharp turn and keep backing up at that angle. The fold stops increasing before the hulls overlap. If the rig or load meets an obstruction, both stop and the bar stays attached. Detaching with **T** leaves the vehicle in its current condition. **Y** starts repair only when the entire load is inside the bay.

## Building-repair truck

Two Army engineer trucks start at the post. One is parked on the east side between the workshop and tent pad. The spare is at the west end of the southern motor pool. Stop alongside collapsed rubble once the fire is out. Press **R** or tap **Repair…** and stay stopped for six seconds. Moving the truck or blocking the restored footprint interrupts work. On completion the building's original artwork and solid footprint return together. The first implementation covers collapsed buildings and tents with existing damage profiles. The vehicle maintenance truck continues to service vehicles.

## Implementation and acceptance

| Order | Work | Direct check |
|---|---|---|
| 1 | Survey the western site and reserve the recovery maneuvering area. | Check the entrance, loop, and bay against map objects and the planned full rig footprint. Demonstrate a dry road approach. |
| 2 | Build the post and change the fresh-run spawn. Stage Jeeps, support vehicles, vehicles under repair, and parked light and heavy recovery rigs. | Inspect gameplay captures at intended scale in both cameras and mobile layouts. Drive out from a fresh spawn. Verify that tents ignite, are destroyed, and fail under fewer equivalent hits than a house. Obtain owner visual approval before step 3. |
| 3a | Prove heavy-rig handoff and bay clearance after roster switching is available. | Disable the original tank on a dry route, switch to the rig at the post and repeat with the rig staged elsewhere. Verify the tank stays put in both cases. Drive out, line up, and try valid and obstructed hookups. Check the planned bay and approaches against the loaded footprints. |
| 3b | Complete a heavy tow and timed service. | Record both vehicles moving together through bends and through the service approach gate. Check gate clearance for the trailing tank, blocked movement, detach and reattach, and that service starts only inside the bay. Board the same repaired tank and drive away. Verify an unrelated damaged object and vehicle position survive. Play the full loop with keyboard and exercise the recovery actions with emulated touch, both camera modes, and both orientations. |
| 4 | Apply the same tow rules to both recovery vehicles and to operational loads. | Tow a running tank with both rigs and a running civilian vehicle with the light wrecker. Verify that towing preserves vehicle condition and possession. Test bridge support before allowing loaded crossings. |
