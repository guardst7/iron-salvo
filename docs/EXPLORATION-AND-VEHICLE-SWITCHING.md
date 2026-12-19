# Exploration and Allied vehicle switching

The player scouts River Farms from the Field Repair Post and builds a roster of vehicles they can return to later. The owner approved shared Allied sight, remembered battlefield scenery, and independent switches for exploration and fog. This is the revised design and implementation plan. The first prototype was rejected. Gameplay implementation awaits a separate assignment.

## Exploration and discovery

| Map state | What the player sees |
|---|---|
| Unexplored | Black on the battlefield and tactical map when exploration is required. |
| Currently visible | Live terrain, structures, and vehicles inside the combined sight of all Allied vehicles and structures. |
| Explored, outside current sight | The same detailed battlefield artwork, with a light gray tint and the state frozen as of last observation. The tactical map shows the same knowledge at map scale. A building still looks intact if it was destroyed under fog. A moving enemy that enters under fog remains hidden. |

On a new run, the post's structures and parked Allied vehicles reveal their surroundings. Every active Allied vehicle or structure contributes independently, including away from the post and while the player drives something else. Sight around a moving Allied vehicle moves with it. Overlapping sources keep an area live until the last source leaves. Use radius values set by vehicle or structure type, with a common default to start. Apply the same world-space sight in both camera modes and keep it independent of camera position or zoom. Tag allegiance explicitly. Civilian fixtures and unclaimed vehicles contribute no sight. The proposed rule is that destroyed structures and disabled vehicles stop contributing. Tune radii in playtesting.

Record discovery when a vehicle is observed by any Allied sight source. A vehicle already belonging to the Allied squadron is known through its own shared sight. A civilian still needs to be discovered and commandeered in person before joining the roster and contributing sight. Map visibility settings affect what is displayed and do not change possession. Keep explored areas, last-seen records and discovery for the life of the run. A new run resets this knowledge.

### Settings

Both settings default to **On** in the proposed first build. Change either setting during a run with keyboard or touch. Save preferences independently across launches.

| Require Exploration | Fog of War | Display rule |
|---|---|---|
| On | On | Hide unexplored ground. Show live world within Allied sight and remembered scenery elsewhere in explored ground. |
| On | Off | Hide unexplored ground. Show real-time activity across all explored ground. |
| Off | On | Show the baseline map layout everywhere. Show live activity within Allied sight and last observed changes elsewhere. Where there has never been Allied sight, use the authored terrain and stationary scenery with the same tint. |
| Off | Off | Show the entire world live. |

Keep recording actual Allied sight and history under every setting combination. Temporarily revealing the map through Settings does not mark it explored. Turning the settings back on restores the boundaries and snapshots associated with actual Allied observation. Retain the exploration state and preferences separately.

### Rendering and memory

1. Track explored and currently visible regions separately in world space. Recompute current visibility from the combined Allied sources when sources move, change allegiance, or lose sight, regardless of whether those regions are on screen. Use the same visibility data in the battlefield and tactical map.
2. Retain full-detail authored terrain and scenery using the existing renderer and artwork. Prototype memory in a small group of terrain chunks first. Prefer storing last observed changes to structures, bridges, fixed objects, and lasting ground marks, then drawing those states with their normal sprites and transforms. Capture immutable render data when observed so later simulation changes cannot leak into the remembered view. Profile memory and frame cost before increasing River Farms coverage. If rebuilding a remembered scene proves impractical, evaluate a bounded chunk snapshot cache without replacing the artwork with a chart.
3. Draw live entities only in areas that the settings permit to be live. For moving non-Allied contacts, show current position during observation and keep any last-seen marker explicitly historical. A snapshot of scenery should not give a live enemy marker or fire effect under fog. Use the same rules for clicking and listing contacts in the tactical map. Clip visibility in world space, including across chunk edges and multi-cell structures, using the same transforms as the live renderer. Gray remembered scenery lightly so terrain, buildings, and roads remain readable.

## Possession and eligibility

| Vehicle state | Player action |
|---|---|
| Discovered Allied vehicle, operational and unoccupied | Select it from the roster, including in explored territory outside current sight. |
| Discovered civilian vehicle in civilian possession | Approach, stop, and use **Commandeer**. Successful boarding records Allied possession for the rest of the run. |
| Previously commandeered civilian vehicle | Use the same roster and switch rules as for other Allied vehicles. |
| Undiscovered vehicle, or vehicle outside Allied possession | No remote switch. |
| Known Allied vehicle that is occupied, moving, disabled, burning, submerged, or undergoing repair | Unavailable for transfer while the condition lasts. A wreck can remain marked for recovery. |

Store vehicle discovery and possession by stable vehicle ID, separately from current position and condition. The source vehicle remains in the run where the player stopped it. The target stays where it was parked until control changes. Retain damage, orientation, and any other world changes during both local and remote switches.

## Roster identification and preview

1. Give repeated River Farms vehicles a stable roster name tied to their authored vehicle ID. Use names like **Motor Pool Tank 2** and **Engineer Truck 2**. Moving a vehicle changes its distance, bearing, and map pin. The roster name stays with the vehicle. Keep the existing vehicle profiles and transfer controls.
2. Reuse the overhead vehicle art and give the north-up locator its own full-width row in the selected-vehicle panel. Show a wider area around the selected contact, with its pin and a current-vehicle marker when that marker fits. Clicking or tapping the locator opens the full tactical map focused on identifying that contact. Back to roster returns to the original selection. Follow the tactical map's visibility rules and retain the distance and direction text.
3. Outline the selected vehicle in the battlefield view while the roster is open. Offer **Show on battlefield** to shrink the modal and uncover the target when the list obscures it. Keep the camera and selected vehicle fixed while opening, locating, and returning to the list. Use the same controls with mouse, keyboard, and touch.
4. Check duplicate names, preview rendering, on-screen and off-screen selections, portrait and landscape layouts, and normal vehicle switching. Check rollback by opening the game with `?roster=classic`. This restores the previous names and presentation for that URL while retaining the run's vehicle rules. Remove the parameter to return to the updated roster. The default is controlled at the roster initialization in `js/game.js` so it can also be changed for everyone in one place.

## Transfer flow

1. Open **Vehicles** during normal play or after a breakdown. The roster shows the target's name, location, distance, and whether it is on screen. Stop the current vehicle before confirming.
2. At confirmation, project the target vehicle's center into the current gameplay viewport. Camera rotation, zoom, and window dimensions determine whether it is on screen. The fog and exploration settings do not affect that calculation.
3. For an on-screen target, the driver exits, runs to the target, and boards it. The camera follows the run. Try a straight path first, then search near both vehicles, then look farther out for a route through a gate or around an obstacle. If a full route cannot be found, show the same short departure used for off-screen transfers and cut to the selected vehicle. If an obstacle interrupts the run, finish the handoff from there.
4. For an off-screen target, the driver exits and runs a short distance toward it before the camera cuts to the target. This departure does not scale with distance. A sunk source uses the existing dry-bank recovery point for the driver's departure when that point is clear.
5. Keep the simulation running with one pending transfer at a time. Allow cancellation and recheck the target while the soldier runs. If the target moves or becomes ineligible, retain the source and report the reason. The nearby **E** action uses a full run when possible, including when commandeering a civilian vehicle. If the runner cannot reach a door, show a short departure where there is space and cut to the destination. The **Board repaired vehicle** service action retains its close boarding sequence.

## Implementation order and direct checks

| Slice | Work | Acceptance evidence |
|---|---|---|
| 1a. Sight and remembered scenery | Prototype shared sight and full-detail memory in a small section of River Farms. | Show the same road, terrain, and building artwork live, remembered with a light gray tint, and live again. Change a previously observed building under fog and verify the old appearance stays until sight returns. Move a test contact into that area, and verify that neither the battlefield nor the tactical map shows its live position. Capture all three views for owner review before scaling up. |
| 1b. Shared sight at map scale | Enable Allied sight and discovery throughout River Farms. | Verify a parked Allied vehicle and a remote Allied structure each reveal their own area. Remove one of two overlapping sources and verify the overlapping area stays live until both are gone. Confirm civilians generate no sight before commandeering. Verify camera changes and chunk evictions preserve the view, and measure memory and frame cost during an extended drive. |
| 1c. Independent settings | Add both toggles and their preferences. | Verify all four combinations using one currently visible spot, one previously explored spot, and one never explored spot. With exploration on and fog off, verify a moving contact remains live in explored ground and hidden in unrevealed ground. Toggle mid-run, verify the actual history returns, and relaunch to check both preferences. Exercise desktop and both touch orientations. |
| 2. Roster and transfers | Add Allied possession, local commandeering, and a visible driver run when switching. | Verify an on-screen run around an obstacle and boarding, then verify a visible departure and cut for an off-screen target. Resize the viewport to reclassify the same parked target, and check both flows with fog disabled. Cancel a transfer, invalidate a target mid-run, and check that both vehicles stay in place. Prove a civilian car becomes available in the roster only after local commandeering. |
| 3. Heavy recovery | Use the roster for the dry-land heavy tank tow and timed post repair. | Start recovery once with the rig at the post and once with it parked elsewhere. Complete a loaded return through a gate and board the same repaired tank after service. Follow the detailed towing checks in the [Field Repair Post plan](FIELD-REPAIR-POST.md#implementation-and-acceptance). |

Exercise the tactical map and roster on keyboard and emulated touch in both mobile orientations. Check state continuity across camera and layout changes. Compare the visible movement and handoff at typical Field Repair Post parking distances and for a target across River Farms.

The exploration model is informed by the separation of unexplored terrain, remembered terrain, and current line of sight in [Age of Empires II: Definitive Edition](https://www.ageofempires.com/learn-to-play/expanding-your-empire-aoe2/) and its [scenario editor visibility controls](https://support.ageofempires.com/hc/en-us/articles/8476566769556-Scenario-Editor-Interface).
