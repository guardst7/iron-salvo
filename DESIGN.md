# Iron Salvo — Design Baseline

Status: governing baseline with world-first direction recorded 2026-12-15; specific mechanics, tuning and future scope remain open.

This file records the requirements and decisions established in the project discussion. Proposed details are not approved work. Changes to approved requirements require the project owner's authorization.

## 1. Product identity and intent

- Permanent owner-approved game name: **Iron Salvo**.
- Permanent repository and application identifier: `iron-salvo`.
- Approved project directory: `C:\Repos\iron-salvo`.
- Intended game: a top-down tactical tank game inspired by the gameplay of Bolo and the implementation and presentation of Blackwater Bay.
- Goal: a visually appealing game that can be played on a laptop or phone, without requiring the owner to produce artwork or implement the software.
- Reference project: `C:\Repos\blackwater-bay-enhanced-v2` / https://github.com/guardst7/blackwater-bay. Use as a read-only reference, not as a target for changes.

The owner of both projects authorizes copying, reuse, adaptation, and modification of relevant Blackwater Bay code, artwork, assets, scripts, tests, and documentation within Iron Salvo. Preserve applicable third-party notices and remove inherited Blackwater Bay branding from the Iron Salvo application. The original Blackwater Bay project is strictly read-only, including its dependencies, Git state, and deployments. Do not use shared writable dependencies or links. Keep all work inside Iron Salvo or isolated temporary locations, and do not rename or relocate the project.

The name was selected by the owner after preliminary game-title screening. Trademark clearance and remote repository availability are not established by that screening.

## 2. Established requirements

### Owner-authorized fuel tuning addition (2026-12-22)

The owner authorized a global fuel consumption multiplier, initially `10.0` in `config/gameplay/tuning.json`, and an individual multiplier, initially `1.0`, in every motorized vehicle tuning file. Both finite positive values multiply the existing distance-based, terrain-specific MPG calculation. Existing fuel capacities, MPG, movement, transfer and refueling behavior remain unchanged. The individual value tunes only its vehicle; the global value tunes all powered vehicles.

| ID | Requirement |
|---|---|
| R-01 | Use a true top-down 2D world and rendering architecture, following the Blackwater Bay approach where practical. Full 3D is not the current direction. |
| R-02 | Use detailed, visually cohesive original artwork. Realistic and illustrated/Blackwater Bay-like styles are both acceptable candidates; the final art style is open. |
| R-03 | Moving tank hulls and turrets must support smooth continuous 360-degree rotation, not discrete directional sprite headings. Use overhead artwork suitable for free rotation. |
| R-04 | All world artwork uses a true overhead view, perpendicular to the ground plane at 90 degrees. This applies to vehicles, buildings, vegetation, props, terrain, and all infrastructure, including future construction. Simulation and collision geometry remain 2D. |
| R-05 | Tank turret angle is relative to hull heading, with independent turret control. |
| R-06 | Support north-up and hull-heading-up camera modes, selectable by the player. In heading-up mode the world rotates around the tank; turret aiming must not rotate the camera. |
| R-07 | Support portrait and landscape gameplay on mobile. Neither orientation is required exclusively. Preserve game state when changing orientation; use one simulation and adapt the viewport and controls. |
| R-08 | Touch controls overlay the battlefield in both orientations, rather than requiring a separate portrait control panel. Left joystick drives/steers; right joystick aims the turret; tapping the right joystick center fires. |
| R-09 | Support laptop/desktop gameplay with keyboard and mouse and responsive viewport sizing. |
| R-10 | Deliver an installable PWA with offline single-player gameplay, comparable to Blackwater Bay's application model. |
| R-11 | AI agents create all original artwork/assets and implement the game. The owner is not responsible for manual art, modeling, sourcing asset packs, coding or routine development testing. |
| R-12 | Reuse Blackwater Bay's applicable implementation patterns or code rather than unnecessarily reinventing established systems. Verify actual reuse feasibility from the source. |
| R-13 | Treat time, quota, compute and money as limited resources; prioritize direct evidence and avoid unnecessary complexity and rework. |

## 2a. Owner's vision for the world

The owner wants a countryside that responds visibly to a tank's movement and fire. Combat, enemies, and objectives deserve their own design discussion.

For map objects, the owner set the order. Build a shared way to define object types and place instances, then verify River Farms still looks the same. Next, prove that the tank stops at physical boundaries of selected intact objects on that map. Once contact works, design cause-specific damage stages, corresponding artwork and footprints, and effects such as fire where appropriate. The system must serve multiple object types. [Map object design and phased plan](docs/MAP-OBJECTS.md)

| ID | World design intent |
|---|---|
| R-14 | Make the environment respond to what the player does. A tank can hit or run over appropriate objects, and the result depends on what it encounters. |
| R-15 | Deep river water should sink a tank. A shallow ford may allow a tank to cross. Water thresholds, bridge support rules, and handling on different land surfaces remain open. |
| R-16 | A barn can be damaged by a collision and show different damage when shot, possibly including fire. Selected trees can fall and farm equipment such as a tractor can break when run over. Damage stages, openings, and individual object responses are open design choices. |
| R-17 | Driving through a crop field, such as corn, can leave a visibly damaged path. Visible tank tracks in susceptible ground, their lifetime, and how long environmental changes persist are design proposals. |
| R-18 | Make the rural setting convincing. Some narrow paths may read as paired tire tracks. Other routes may need modest widening. Fields, farm buildings, equipment, and landmarks can give routes their character. |

The owner is exploring a **French countryside after D-Day, WWII-era** setting: working farms, villages, field roads and rutted tracks, crops (corn is a requested example), trees, barns, farm machinery, metal windmill, water tower, possible wildlife/livestock. This is the preferred direction to design toward, not final historical dates, factions, equipment roster, region, exact artwork style or release scope. Later possible enemies include tanks, pillboxes, infantry and trenches; one possible mission is crossing a map to attack a fortified objective. These are brainstorming items requiring a separate gameplay design and assignment, not permission to implement them now.

The owner identified terrain resistance as a gameplay priority. Road and field choices should affect how the tank accelerates, turns, and maintains speed. The first proposed comparison uses the existing road and grass in River Farms. Crops can later add resistance over the underlying soil, and fences can use the object contact system. [Terrain design and verification plan](docs/TERRAIN.md#first-playable-slice--firm-road-and-grass)

The owner wants several natural shallows as alternatives to convenient bridge crossings. A ford is confined to the river, with natural ground cover on the banks. River depth and vehicle type should determine whether a tank, truck, or tractor can cross, becomes partially submerged, or sinks. Place a visually distinct mix of stone and concrete, steel or iron, and wooden bridges around River Farms. Gunfire should cause staged damage a player or AI can use to force a detour. Stone and concrete bridges should be hardest to collapse, steel or iron somewhat easier, and wooden bridges much easier. Gunfire can ignite wood, and animated fire can spread from the hit section until it engulfs the bridge. [River traversal and bridge damage](docs/TERRAIN.md#proposed-bridge-damage)

For the first recovery mechanic, sinking a player-controlled vehicle offers **Restart game** or **Recover vehicle**. Recovery puts the vehicle back on dry ground on the bank where it began that crossing. The owner wants a more realistic recovery mechanic later. [Initial vehicle recovery](docs/TERRAIN.md#initial-vehicle-recovery)

The owner selected the existing tractors as the scale reference for paired tire tracks. River Farms uses the tractor dimensions on three existing routes, including one visible at spawn and another just across the first bridge. [Two-track trail design and rollout](docs/TERRAIN.md#two-track-trail-rollout)

The supporting notes propose ways to realize this vision, including a shared world simulation, mud handling, visible track marks, and an enemy-free proving ground. The roadmap offers one possible sequence. Each playable slice and its acceptance criteria are chosen in TASK when the owner assigns work. [World simulation](docs/WORLD-SIMULATION.md) · [Terrain](docs/TERRAIN.md) · [Destruction](docs/DESTRUCTION.md) · [Proving ground](docs/PROVING-GROUND.md) · [Roadmap](docs/ROADMAP.md)

## 2b. Owner's vision for driveable vehicles

The owner approved shared Allied sight. Every Allied vehicle and structure has a sight radius, including parked vehicles and vehicles away from the Field Repair Post. Explored ground remains known for the run. Outside current Allied sight, the player sees a slightly grayed view of the actual scenery as last observed. Hidden movement and changes to the world become visible when Allied sight returns. The owner approved switching to a discovered, operational, unoccupied Allied vehicle. Civilian vehicles join the roster only after discovery and in-person commandeering through the existing nearby boarding action. Whether commandeering has wider gameplay consequences remains open. [Exploration and vehicle switching plan](docs/EXPLORATION-AND-VEHICLE-SWITCHING.md)

The owner approved two independent settings. **Require Exploration** gates terrain reveal. **Fog of War** gates live updates outside current Allied sight. With exploration on and fog off, explored ground stays live. With exploration off and fog on, map layout is known from the start and live updates still require Allied sight. Both off gives a fully live map. [Settings and visibility rules](docs/EXPLORATION-AND-VEHICLE-SWITCHING.md#settings)

Populate the map with driveable farm tractors and period civilian cars and trucks from the 1930s and 1940s. The military roster should include army fuel and maintenance trucks and can grow to include other tanks and period military vehicles. The exact roster, vehicle roles, and how the transfer appears on screen remain open.

All driveable vehicles should have progressive damage and visible destruction stages, with fire and explosions suited to the vehicle. Destruction of a fuel truck should be an especially dramatic in-game event. Reuse the existing vehicle contact, terrain, and river systems where practical as new vehicle types become driveable. Details and sequencing belong in a separate implementation plan.

Collision damage should look like a wreck at the point of contact. Front, rear, and side impacts damage their respective parts of the vehicle, and a crash can crack or shatter nearby glass. Ballistic hits have their own visual damage. Both kinds can accumulate on the same vehicle. Army maintenance trucks can service nearby parked, operable, non-burning vehicles on dry ground. The first pass uses a 3.5-second service action while the truck stays stopped. Repair supplies and recovery of wrecks remain open for design.

The local River Farms build uses these rules for the existing tractors and adds civilian cars and cargo trucks, two army support trucks, and a light tank. The fleet shares the river geometry and has per-vehicle handling, footprint, damage, and wading profiles. [Vehicle playtest](docs/VEHICLE-PLAYTEST.md)

The dashboard shows remaining damage units as a fraction of the active vehicle's maximum integrity. A thin, unlabeled bar below the fuel gauges shrinks from green through yellow, orange and red. A crashed-car icon sits to its left. At zero integrity the vehicle cannot drive, the bar is empty, and only the icon blinks red.

### Continuing after vehicle destruction

When the player's vehicle is disabled, the same vehicle switch menu remains available. For the current playtest, the driver exits and runs to a destination in the gameplay viewport, then boards it. For an off-screen destination the driver begins running toward it before the camera cuts to the destination. The viewport at confirmation determines which sequence plays, independently of fog settings. The distance-based transfer penalty is suspended. A replacement vehicle or recovery rig stays at its actual position until the player takes control.

The Allied tank squadron has just moved into the area and operates from temporary facilities. Axis forces may already have entrenched positions, including pillboxes and bunkers. Missions will be defined separately.

The makeshift Allied Field Repair Post near the far west edge of River Farms is the normal new-game spawn and repair destination. During the mud recovery playtest, River Farms starts at a nearby test area by default. The owner selected player-driven recovery. A vehicle stays where the player left it while control switches to a recovery vehicle at its actual location. Both the heavy rig and the light wrecker can tow any unoccupied driveable vehicle on land, including vehicles bogged in mud, operational vehicles, and civilian vehicles. The player can detach in the field or use the post's service bay. Fuel logistics remain future work. [Field Repair Post plan](docs/FIELD-REPAIR-POST.md)

The owner confirmed the west-side candidate southwest of West Farm. Build and review the WWII Allied outpost first, with multiple destructible, flammable tents weaker than houses, a maintenance area, military Jeeps, and parked recovery vehicles. Implement working towing and recovery after the owner approves the outpost's appearance.

The owner approved the outpost's appearance and requested a larger motor pool with a parked fuel truck and several more tanks. The owner authorized a driveable building-repair truck that can park near a collapsed tent or building and rebuild it through a timed action.

Starting River Farms provides two independently driveable building-repair trucks at the post so the spare is available if the other truck is destroyed.

The Field Repair Post has a temporary sandbag perimeter. The main entrance and the motor-pool exit in the south wall each have a guard shack and an automatic barrier that opens for vehicles and the driver on foot. Leave clear room within the wall for future expansion.

**Owner-authorized map update:** The south perimeter was extended to enclose the fuel depot and its firm-ground approach. The automatic south gate now aligns with the depot bay access, while the practice recovery rigs remain outside the extended wall.

**Owner-authorized map update:** An automatic east-road gate now opens the perimeter where the east-west dirt road crosses the east wall. The wall remains continuous on both sides of that road opening.

**Owner-authorized map update:** Guard shacks sit close to the inside face of the east-road and south depot fences beside their gates, outside the vehicle lanes. The original north-gate shack remains unchanged.

**Owner-authorized map update:** A large plain dark-olive canvas tent sits beside the recovery service bay. It uses the medical tent's fabric color and top-down style without the cross or medical markings, and leaves the service approach clear.

**Owner-authorized map update:** Two matching large tents occupy the west side of the fuel depot, with their long axes east-west. Both retain open clearance from the perimeter fence, fuel tanks, and vehicle route.

**Owner-authorized design clarification:** The requirement for true overhead artwork does not lock buildings to north-up placement. Valid top-down building sprites may be rotated on the map; remove validator restrictions that impose a fixed building orientation.


Tow bars belong to the vehicles in the run. A parked tow stays connected when the player switches vehicles. Recovery rigs can form a train with one incoming and one outgoing bar per vehicle. The driver operates the lead rig, and the train cannot form a loop. Either recovery rig can winch the front of a parked train within cable reach and automatically attach its tow bar at close range. An obstruction stops the pull and preserves the existing links. [World-owned tow connections](docs/TOW-CONNECTIONS.md)

### On-foot crew and timed charges

The driver should be able to leave a vehicle voluntarily and plant a timed charge near an eligible bridge, vehicle, building, or other destructible map object. When the in-game timer expires, the charge damages the object through its existing destruction stages and can destroy it. This gives the player a way to demolish objects without firing a vehicle weapon.

Leaving the vehicle should be a risky choice. A soldier on foot is highly vulnerable to shell impacts, small-arms fire, and being run over. Those risks also apply while walking between vehicles or leaving a wreck. Charge availability, fuse timing, and the consequences of losing the driver remain open design decisions. [Proposed implementation sequence](docs/ROADMAP.md#on-foot-crew-and-demolition)

## 3. Technical interpretation of established requirements

### Physical distance and future vehicle speed direction

The owner approved a shared standard of **6.2 world units per foot** for physical-distance calculations. Preserve existing world coordinates and physics; this does not verify or authorize correction of existing vehicle dimensions. New vehicle assets should start from documented real dimensions, convert using this standard, and distinguish artwork dimensions from collision footprints. Existing speed tuning remains unchanged. For future speed tuning, the current medical Jeep's actual configured gameplay speed is the reference; other vehicle top speeds may be scaled by historical relative top-speed references. This is future work and is not part of the authorized fuel/logistics assignment.

### Mobile bridgelayer decision

The owner authorized a driveable bridgelaying tank with deployable and retrievable bridges. A deployed bridge is an independent world object whose traversal support, damage, rendering and world state do not depend on the vehicle. Deployment changes the vehicle to its no-bridge appearance; retrieval removes the deployed object and restores the carried-bridge appearance. Bridge identity and damage need not persist through retrieval. The vehicle may load a replacement bridge section at the Field Repair Post service bay. See the active task in TASK.md for scope and acceptance criteria.

The owner further authorized a configurable load threshold that can cause a portable bridge to collapse under the heavy recovery vehicle. Store the threshold in bridge tuning configuration so it can be raised or lowered without code changes. This is an intentional exception to the earlier portable-bridge no-weight-limit direction. Heavy recovery vehicles may need to use fords or permanent bridges for recovery work.

These describe the intended baseline, not a final architecture or authorization to implement it.

### World and rendering

Use 2D world coordinates independent of screen orientation and camera transform. All artwork shows the world directly from above. Use separate transparent hull and turret sprites with aligned pivots. Communicate height and depth through material detail, lighting and ground shadows.

North-up is the authoritative world coordinate system and artistic reference. Design, compose, and evaluate the scene north-up first. Hull-heading-up applies a single camera transform to the completed world around the tank. Object orientation, world coordinates, collision geometry, light direction, and simulation state remain in that world space.

Support multiple independently authored battlefields with stable map identifiers. A battlefield owns its bounds, spawn points, and shared world coordinates. Terrain rendering keeps the visible chunks and surrounding chunks ready before they are exposed. The buffer accounts for camera rotation and is maintained as the player moves. Theater order and progression rules remain open.

Buildings use roof plans with ridges, gutters, chimneys and material wear to communicate their form. Trees and vegetation show radial or irregular canopy shapes viewed from directly above. Vary assets, scale, and placement. True overhead sprites may rotate as needed for placement and function.

Bridges use true overhead plan-view artwork suitable for arbitrary world rotation, with deck, supports, rails, and entrances aligned to their crossing and road approaches. Roads, rivers, terrain and directionally placed infrastructure use ground-plane artwork where arbitrary orientation is needed. Fence and wall art must suit its world alignment. Cast shadows and light direction are world-space. Keep directional shadows separate from freely rotating sprites where practical.

Do not substitute a single painted battlefield for independently placeable assets when testing reusable world artwork. A concept image can guide aesthetics but cannot establish that a particular asset pipeline works in game.

### Hull, turret and camera

Represent the hull orientation in world coordinates and the turret angle relative to the hull. With a consistent angle convention, world firing heading is the wrapped sum of hull heading and relative turret angle. Convert input between screen and world coordinates as needed. Camera mode changes rendering and input transforms, not the underlying world simulation. The camera follows hull heading in heading-up mode, never turret heading.

Blackwater Bay's movement, camera, input and PWA systems are candidates for reuse. Tanks differ from ships in traction and steering; the precise tank motion model is still open. Canvas 2D is the working demonstration renderer and recommended incremental foundation for the proposed world phases; production engine decision is not finalized. Do not introduce a new engine or full physics library merely because it is available.

### Controls

The center tap to fire must coexist with drag-to-aim. Avoid accidental firing when aiming. Gesture thresholds, dead zones, rate of fire, stabilization behavior, exact keyboard bindings, zoom, haptics and customization remain implementation proposals or open design details until authorized. Relative turret state does not by itself prescribe whether a particular input scheme holds a world-space aim target while the hull turns.

### Application

Reuse suitable installation, offline release, input and update patterns from Blackwater Bay. GitHub Pages is a prospective hosting option, not authorization to deploy. The release packaging and update policy are to be specified when relevant.

## 4. Open decisions — do not assume approval

| Topic | Status / candidates |
|---|---|
| Artwork style | Open: realistic overhead vs illustrated in the spirit of Blackwater Bay. |
| Military era and factions | Owner is exploring WWII French countryside after D-Day; exact time, location, historical fidelity, factions and roster remain open. |
| World structure | Separate map descriptors and a large River Farms battlefield exist; theater progression, future maps and handcrafted/procedural mix remain open. |
| Tank movement | Existing demonstration implements acceleration, reverse, pivot turning; terrain and obstacle behavior to be designed as above; final tuning and realism level open. |
| Combat | Current tracer/muzzle flash demonstration only. Environmental contact and real projectile-hit behavior are proposed ahead of hostile combat. Reload, armor, and broader combat rules remain open. Finite tank-shell inventories and ammunition logistics are authorized under the 2026-12-22 ammunition assignment. |
| Engineering | Bolo-inspired engineering, bridges, pillboxes, mines and repairs discussed; specific mechanics not approved. |
| Logistics and territory | Bases, resupply, resources and capture discussed; exact rules open. |
| Opponents and objectives | The owner wants a separate design discussion for combat and objectives. Candidate enemies and a fortified objective are listed above. AI rules, victory conditions, modes, progression and balance remain open. |
| Persistence and multiplayer | Retaining visible environmental changes when revisiting an area is a proposal. Save/resume across restarts and multiplayer remain open. |
| Rendering engine and code reuse | Working Canvas 2D demo and documented Blackwater Bay adaptations exist; continue incrementally unless evidence supports an owner-authorized change. Final production engine remains open. |
| First playable release | Feature list, sequencing and acceptance criteria not yet approved. |
| Licensing, distribution and branding artwork | Open; project name selected, no license or remote deployment authorized. |

## 5. Rejected / superseded direction

The earlier procedural full-3D prototype did not establish the required asset or world visual quality. It is not the foundation of Iron Salvo. Do not resume that approach, import it or repeat the experiment without explicit authorization and a materially justified new capability. Fixed-angle 2.5D directional vehicle sprites are not the selected solution because the desired tanks rotate continuously. The owner superseded the earlier allowance for oblique environmental art. The current 90-degree plan-view requirement applies to every world asset.

The earlier dedicated portrait control panel has been superseded by overlay controls in both orientations. Neither old concept image nor suggested milestone overrides this baseline.

## 6. Evidence gaps

- Task 001 exercised the native image-generation tool and produced reusable artwork and a local renderer for feasibility assessment. See TASK.md for verification and acceptance status.
- Task 001 inspected Blackwater Bay and recorded specific code adaptations. Production reuse beyond the demonstration remains to be assessed against the relevant scope.
- Reported browser motion/cache checks exist; physical phone performance, offline installation and production runtime performance remain unverified. Do not infer these from emulated touch.
- River Farms has verified collision, damage, and movement of selected objects and terrain-dependent tank handling. River traversal, recovery, and destructible bridges have focused desktop Brave checks. Changes to the ground and physical-device verification remain open. [Task record](TASK.md)
- The final art style and graphical quality acceptance decision remain with the owner.

These gaps are not permission to change the project direction. Use direct, bounded evidence when the corresponding work is authorized.

### Owner-authorized ammunition logistics assignment (2026-12-22)

The owner authorized a bounded implementation of finite, configured ammunition, centralized consumption by successful firing, independent vehicle ammunition stores, compatible transfers from supply vehicles, and an Armory Depot for combat-vehicle resupply and supply-vehicle replenishment. These features must reuse existing firing, vehicle, configuration and logistics architecture where suitable. Existing fuel behavior remains independent and unchanged. The assignment does not resolve mission, territory, construction, resource-economy or other open gameplay decisions.
