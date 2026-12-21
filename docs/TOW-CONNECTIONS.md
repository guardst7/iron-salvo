# World-owned tow connections

A tow bar connects a recovery vehicle's rear hitch to a parked vehicle. Both ends have stable vehicle IDs. The bar remains in the run when the driver changes vehicles. Only a driver in the lead rig can move the train. A vehicle with an incoming bar cannot be boarded until that bar is released.

## Trains and safety

Three practice rigs are parked in a line on the dirt pad outside the extended south wall, southwest of its gate in River Farms. In **Vehicles**, switch to **Practice Rig 2 (light)** and press **T** to attach Rig 3 behind it. Switch to **Practice Rig 1 (heavy)** and press **T** to attach Rig 2. Drive Rig 1 to move the entire train.

- A recovery rig has one outgoing bar. Each load can have one incoming bar. A rig can have both, so one rig can pull another rig that already has a load. Approach the front of that rig so its rear bar stays connected. Reject loops and duplicate claims.
- Press **T** in a stopped lead rig to detach its first link. Downstream links stay attached. You can then operate the new lead rig.
- Plan each vehicle's next pose in order. Check every body against the world and the rest of the train before committing movement. A blocked tail stops the whole train at its last valid positions. Reverse retains the same fold and clearance rules. Keep gates open for the trailing vehicles.
- Both recovery rigs can winch an individual vehicle or an assembled train. Park with the winch facing the front of the train within cable reach and press **T** once. The rig stays parked while the cable reels in and the existing bars pull the remaining vehicles along. The lead bar attaches automatically at short range. Press **T** during the pull to release the cable. Drop off vehicles individually for service.

## Implementation and verification

1. Store tow bars in world state. Verify that parking, switching away, and returning preserves both vehicle IDs and poses.
2. Connect a heavy rig to a light wrecker already towing a tank. Verify that only the head can be driven, all three vehicles move together, and an obstacle at the tail stops every vehicle. Detach the first bar and verify that the second stays in place. Check loop prevention directly.
3. Recheck single vehicle winching, folded reverse, the south gate, and service. Review the loaded train in the browser before expanding the recovery system.
4. For a winch pull, use the same movement planner as driving a train. Check the cable, each existing bar and each moving vehicle, including clearance from the stationary winching rig. Commit the step only after every member clears its checks. If blocked, release the cable, preserve the existing bars, and let the player retry.
5. Test with the three practice rigs. Start with Rigs 2 and 3 connected beyond short bar range of Rig 1. Place a fixture in only the last rig's path and verify the pull stops. Clear it and verify both loads move, Rig 1 stays parked, and its bar attaches without a second key press.

Enemy AI and multiplayer can later use the same connection rules and movement solver. Their simulation must authorize who controls vehicles and resolve simultaneous hookup attempts. This slice covers one local River Farms run.
