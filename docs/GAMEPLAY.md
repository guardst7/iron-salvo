# Iron Salvo — Gameplay and Mechanics

Status: established foundation plus candidate mechanics. Only the baseline in [DESIGN.md](../DESIGN.md) is approved. This document is not a release commitment or authorization to implement.

## 1. Game identity

Iron Salvo is a top-down tactical tank game inspired by Bolo. Combat, terrain, engineering, resources and territorial strategy are the concepts discussed. The exact balance between these elements, the world structure, objectives and release scope remain open.

## 2. Established mechanics

The player controls a tank with continuous hull rotation and an independently controlled turret whose angle is relative to the hull. Both camera modes and both mobile orientations must support the same simulation. The right joystick aims the turret and a center tap fires; details of firing and movement are not yet settled. See [CONTROLS.md](CONTROLS.md).

## 3. Candidate mechanic catalog

All entries below are proposals or open questions, not approved features or required first-release scope.

| ID | Mechanic | Candidate behavior / unresolved choices |
|---|---|---|
| M-01 | Movement | Forward/reverse throttle, acceleration, braking, pivot turning, terrain-dependent traction and momentum; determine intended handling and speed limits. |
| M-02 | Terrain | Roads, grass, forests, mud, swamps, water, bridges and rubble may affect movement, concealment or access. Exact tile/continuous representation and traversal rules open. |
| M-03 | Cannon fire | Projectile travel, reload, limited ammunition, impacts and collision. Exact rate, range and hit rules open. |
| M-04 | Armor and damage | Health/armor, directional protection, destruction and possible component damage. Exact damage and recovery model open. |
| M-05 | Environmental interaction | Damage, destroy or repair objects; determine collision changes, visual variants and persistence. |
| M-06 | Bases and logistics | Capture, defend, repair, refuel and resupply; possible supply networks. Exact ownership, replenishment and resource rules open. |
| M-07 | Engineering | Bolo-inspired engineer, roads, bridges, pillboxes, walls, mines and repairs. Actor controls, construction rules, costs and timing open. |
| M-08 | Opponents | AI tanks or defensive structures; navigation, detection, combat and behavior open. |
| M-09 | Objectives | Exploration, conquest, capture, defense, survival or scenarios. Victory/failure and progression open. |
| M-10 | Persistence | Potential save/resume of a changing world. Scope and save semantics open; offline play is separately required. |
| M-11 | Multiplayer | Future consideration only. No server, network protocol or multiplayer architecture approved. |

## 4. World and era decisions

Large explorable world, bounded battlefields or both remain possible. Handcrafted versus procedural generation is open. WWII, Cold War, modern or fictional military settings are candidates; no era, faction or vehicle roster has been selected. Do not infer era from the generated concept art.

## 5. Mechanic specification template

When a mechanic is approved, document its objective, inputs, state, rules, transitions, constraints, interaction with other mechanics, configuration values (if relevant), visual/audio feedback and acceptance tests. Assign concrete values only when authorized or when routine tuning is delegated by the owner; label provisional values. Keep approved requirements in DESIGN and task-specific scope/criteria in TASK. Do not treat this catalog as an automatic backlog to execute.
