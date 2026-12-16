# Iron Salvo — Gameplay and Mechanics

Status: established foundation plus candidate mechanics. Only the baseline in [DESIGN.md](../DESIGN.md) is approved. This document is not a release commitment or authorization to implement.

## 1. Game identity

Iron Salvo is a top-down tactical tank game inspired by Bolo. A responsive, explorable rural battlefield is the immediate design focus. Combat, terrain, engineering, resources and territorial strategy are the concepts discussed. The exact balance between these elements, the world structure, objectives and release scope remain open.

## 2. Established mechanics

The player controls a tank with continuous hull rotation and an independently controlled turret whose angle is relative to the hull. Both camera modes and both mobile orientations must support the same simulation. The right joystick aims the turret and a center tap fires; details of firing and movement are not yet settled. See [CONTROLS.md](CONTROLS.md).

## 2a. World-first gameplay direction

The owner envisions a world that reacts to the tank. Ramming and shooting a barn can leave different damage, selected trees can fall, and farm equipment can break. Deep rivers should sink tanks, a shallow ford may be traversable, and driving through corn can leave a visibly damaged path. Mud handling, track marks, persistence, and a dedicated proving ground are proposals. See [DESIGN.md](../DESIGN.md) for the vision.

Combat and objectives will have their own design discussion. Candidate tactical elements are tanks, pillboxes, infantry, trenches, defended crossings and a possible mission traversing a map to a fort. Logistics, engineering, friendly forces and mission rules remain open.

## 3. Candidate mechanic catalog

All entries below are proposals or open questions, not approved features or required first-release scope.

| ID | Mechanic | Candidate behavior / unresolved choices |
|---|---|---|
| M-01 | Movement | Forward/reverse throttle, acceleration, braking, pivot turning, terrain-dependent traction and momentum; determine intended handling and speed limits. |
| M-02 | Terrain | Relative movement and support, shallow ford/bridge vs deep water, mud and crops; visibility/concealment and exact values open. See TERRAIN. |
| M-03 | Cannon fire | Projectile travel, reload, limited ammunition, impacts and collision. Exact rate, range and hit rules open. |
| M-04 | Armor and damage | Health/armor, directional protection, destruction and possible component damage. Exact damage and recovery model open. |
| M-05 | Environmental interaction | Type-specific contact vs shot, progressive and localized degradation, collider changes, fire where appropriate; track/crop changes persist during session. Repair and numerical rules open. See DESTRUCTION. |
| M-06 | Bases and logistics | Capture, defend, repair, refuel and resupply; possible supply networks. Exact ownership, replenishment and resource rules open. |
| M-07 | Engineering | Bolo-inspired engineer, roads, bridges, pillboxes, walls, mines and repairs. Actor controls, construction rules, costs and timing open. |
| M-08 | Opponents | Candidates include AI tanks, pillboxes, infantry, trenches and defensive positions. Navigation, detection, combat design, and timing remain open. |
| M-09 | Objectives | Exploration, conquest, capture, defense, survival or scenarios. Victory/failure and progression open. |
| M-10 | Persistence | Keep in-session object and terrain changes independent of the visual cache. Cross-session save/resume and save semantics open; offline play separately required. |
| M-11 | Multiplayer | Future consideration only. No server, network protocol or multiplayer architecture approved. |

## 4. World and era decisions

Current River Farms is a large explorable battlefield loaded by the map catalog. Future maps, progression, handcrafted/procedural mix remain open. The owner is exploring France after D-Day in WWII; make the environment feel like farms, villages, crop fields, rural roads, fords and wooded areas of that setting when authorized. Exact locale/date, historical fidelity, factions, vehicle roster, wildlife/livestock and first release scope remain open. Do not infer a final era or roster from concept art.

## 5. Mechanic specification template

When a mechanic is approved, document its objective, inputs, state, rules, transitions, constraints, interaction with other mechanics, configuration values (if relevant), visual/audio feedback and acceptance tests. Assign concrete values only when authorized or when routine tuning is delegated by the owner; label provisional values. Keep approved requirements in DESIGN and task-specific scope/criteria in TASK. Do not treat this catalog as an automatic backlog to execute.
