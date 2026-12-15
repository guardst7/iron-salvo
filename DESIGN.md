# Iron Salvo — Design Baseline

Status: initial governing baseline; design discussion remains open.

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

## 3. Technical interpretation of established requirements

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

Blackwater Bay's movement, camera, input and PWA systems are candidates for reuse. Tanks differ from ships in traction and steering; the precise tank motion model is still open. Canvas 2D is a candidate because Blackwater Bay uses it, but an engine decision is not finalized. Do not introduce a new engine or full physics library merely because it is available.

### Controls

The center tap to fire must coexist with drag-to-aim. Avoid accidental firing when aiming. Gesture thresholds, dead zones, rate of fire, stabilization behavior, exact keyboard bindings, zoom, haptics and customization remain implementation proposals or open design details until authorized. Relative turret state does not by itself prescribe whether a particular input scheme holds a world-space aim target while the hull turns.

### Application

Reuse suitable installation, offline release, input and update patterns from Blackwater Bay. GitHub Pages is a prospective hosting option, not authorization to deploy. The release packaging and update policy are to be specified when relevant.

## 4. Open decisions — do not assume approval

| Topic | Status / candidates |
|---|---|
| Artwork style | Open: realistic overhead vs illustrated in the spirit of Blackwater Bay. |
| Military era and factions | Open: WWII, Cold War, modern or fictional setting. |
| World structure | Open: large explorable world, bounded battlefields, or both; procedural vs handcrafted. |
| Tank movement | Open: acceleration, reverse, pivot turning, traction, momentum, terrain modifiers and other details. |
| Combat | Open: projectiles, reload, ammunition, armor, damage model and environmental destruction details. |
| Engineering | Bolo-inspired engineering, bridges, pillboxes, mines and repairs discussed; specific mechanics not approved. |
| Logistics and territory | Bases, resupply, resources and capture discussed; exact rules open. |
| Opponents and objectives | Open: AI, victory conditions, modes, exploration and strategy balance. |
| Persistence and multiplayer | Future considerations, not approved implementation scope. |
| Rendering engine and code reuse | Canvas 2D and reuse are candidates; source review and evidence needed before committing. |
| First playable release | Feature list, sequencing and acceptance criteria not yet approved. |
| Licensing, distribution and branding artwork | Open; project name selected, no license or remote deployment authorized. |

## 5. Rejected / superseded direction

The earlier procedural full-3D prototype did not establish the required asset or world visual quality. It is not the foundation of Iron Salvo. Do not resume that approach, import it or repeat the experiment without explicit authorization and a materially justified new capability. Fixed-angle 2.5D directional vehicle sprites are not the selected solution because the desired tanks rotate continuously. The owner superseded the earlier allowance for oblique environmental art. The current 90-degree plan-view requirement applies to every world asset.

The earlier dedicated portrait control panel has been superseded by overlay controls in both orientations. Neither old concept image nor suggested milestone overrides this baseline.

## 6. Evidence gaps

- Task 001 exercised the native image-generation tool and produced reusable artwork and a local renderer for feasibility assessment. See TASK.md for verification and acceptance status.
- Task 001 inspected Blackwater Bay and recorded specific code adaptations. Production reuse beyond the demonstration remains to be assessed against the relevant scope.
- No Iron Salvo laptop or physical phone performance has been measured.
- The final art style and graphical quality acceptance decision remain with the owner.

These gaps are not permission to change the project direction. Use direct, bounded evidence when the corresponding work is authorized.
