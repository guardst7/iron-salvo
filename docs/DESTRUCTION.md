# Iron Salvo — Environmental damage and destruction

**Status.** River Farms implements damage for all building types, red and green tractors, and farm carts. Terrain, trees, and other future object responses remain proposals. [Roadmap](ROADMAP.md) · [Task record](../TASK.md)

The starting barn combines bump, ram, shell, and fire damage on one instance. The first hit can mark the intact roof while the walls remain solid. A hard strike on a weakened long face can open the west side. The eastern end still blocks until the barn becomes low rubble. The neighboring tractor affects the angle of approach to the opening. The game animates flames and drifting smoke when a shell ignites the barn. Its visible damage remains after the fire burns out.

The first balance pass gives the barn 100 integrity. A bump, ram, and shell remove 7, 34, and 24 respectively. A ram needs at least 110 world units per second of normal approach speed. Breaching also requires a ram across the eave in the central or west section that leaves the barn at 45 integrity or less. Continued throttle against a blocked wall counts as one impact until the tank withdraws. An eligible shell has a 32% chance to ignite the barn for seven simulation seconds at four integrity per second. These are initial gameplay values.

The barn has separate authored impact artwork for its four faces and four corners. The collision point selects a patch and places it along the struck face or at the struck corner. Existing marks accumulate on the surface, including when mixed with the current shell-damaged roof. Shell-hole artwork uses the authored roof zone, with fire positioned from the shell hit. Breach and ruin use their established structural sprites and footprints. [Directional artwork and source](../art-source/BARN-IMPACT-LOCATIONS-PROMPTS.md)

Driveable vehicles record collision and ballistic effects separately. Contact speed into the obstacle and the contact point in each vehicle's local coordinates determine dent severity and location. A glancing impact does less damage. Hard impacts can damage nearby glazing and deform the edge of a wheeled vehicle's body. Shells retain their own hit marks. Both kinds can accumulate on the same vehicle. The maintenance truck's field repair resets integrity and visible damage when the timed action completes. [Driveable vehicle vision](../DESIGN.md#2b-owners-vision-for-driveable-vehicles) · [Collision decal source](../art-source/VEHICLE-COLLISION-PROMPT.md)

## 1. Desired result

Running into a barn and shooting it should not be interchangeable methods of reducing a single hidden health number. The player sees the nature, location and extent of damage and the consequences for movement and future interaction. Destroyed objects can obstruct, expose openings, become debris or cease blocking as appropriate. Trees can fall; smaller equipment can be crushed; fields retain visible scars. Fire and smoke may follow a hit according to the object/material, not an obligatory explosion for everything.

Use authored original overhead damage variants plus localized overlays or simple component/section changes. Do not attempt arbitrary physical fracture, dynamic structural engineering or a separate sprite for every combination. A small family of convincing states is preferable to generic disappearance or primitive programmer-art damage.

## 2. Reusable state model

| Dimension | Example values / representation |
|---|---|
| Structural extent | Intact, lightly damaged, heavily damaged, ruined/destroyed; type chooses supported stages and thresholds. |
| Cause and location | Contact/crush, projectile impact, blast (later if needed), fire; local impact position, contact direction and section/zone. |
| Optional behavior/component state | Wall/section open or blocking, tree standing/fallen, tractor operational/wrecked, bridge supporting/failed when implemented. |
| Fire | None, burning, burnt/extinguished as appropriate; time/remaining fuel or equivalent compact state. Fire is orthogonal to structural extent: an intact-looking building may catch fire, a damaged one may not. |
| Pose/footprint | World pose and active collision/support geometry; keep wreck and displaced/fallen geometry consistent with picture. |
| Visual state | Variant reference and local damage details, effects anchor, debris/ground marks, silhouette/shadow/layer. Derived from state. |

Only give types the fields their interactions need. Suggested starting design is discrete structural stages driven by a bounded integrity value or per-section state, plus small orthogonal cause/zone/fire flags. Integrity alone is insufficient to choose all art or collision transitions. Respect thresholds monotonically except explicit repair. Preserve the stable instance ID when state changes. Art variants share real dimensions, anchors, orientation and style; destruction must not pop objects to unrelated coordinates.

## 3. One hit/interaction boundary

Use a single world-level event/command path with target identity, cause, normalized severity, impact point/direction, simulation time and (if relevant) source actor. Transform world contact to the object's local coordinates for section/overlay placement. Type response rules determine state change, visual effects, actual collision, support and tank reaction. Do not hard-code one-off logic in draw calls. Results can expose events for diagnostics and later feedback/AI. Apply state changes exactly once per qualified event.

- **Contact:** contact severity derives from accepted collision conditions, normal approach speed, mass class or simple resistance factors. Sustained throttle against a solid wall must not cause free infinite damage each render frame; choose debounced contact episodes or explicit time-based crush when authorized. Prevent infinite acceleration while blocked. Stronger obstacles should resist; the tank may lose speed or incur damage later. Oblique, reverse and pivot contact need appropriate treatment. Exact weights and thresholds are provisional.
- **Projectile:** When a damage assignment includes shot response, use the existing turret heading and muzzle to test a shot against the first valid world-space target. The shot should record its impact and cause and visibly change the selected object according to its rules. Verify real player input before claiming that shooting works.
- **Fire:** optional type-specific ignition and duration; time-based effects progress independently of render cadence. Fire may advance structural damage or leave charred ruins if enabled. No mandatory spread or wildfire simulation initially. Off-screen handling must preserve time/state and bounded memory.
- **Crush/fall:** when a state transition changes footprint, update collisions and spatial lookup consistently. Render fallen trees as overhead trunks/canopies aligned to a plausible fall direction chosen from impact; fallen trunks may remain a low obstacle or passable depending on type. A barrel, canopy or visual shadow alone is never a physical hit.

Produce the minimum representative art and behavior set first, inspect gameplay-scale captures for both causes, then expand by type. Avoid generating every intact/damaged variant before validating one complete family.

## 4. Target type profiles

These are requirements of the design investigation, not finalized historical statistics or mandatory first-release inventory. Object-specific detail is to be tuned in its task.

| Type | Contact behavior | Shot / fire behavior | Degraded result and geometry |
|---|---|---|---|
| Wood barn, shed | Initially solid or resistant; sufficient repeated/strong impact can break a section/open a path; no free pass through intact roof. | Localized roof/wall damage; severe hits may collapse a portion; possible burn/charred state. | Light/heavy damage, crushed section distinct from shot impact; intact walls remain collidable; collapsed parts may leave rubble. |
| Stone/masonry farmhouse | Stronger obstacle; ordinary low-speed contact should not erase it. | Local damage and potential collapse; fire optional for combustible parts. | Roof/wall damage, partially blocked or ruined; not necessarily same behavior as wood barn. |
| Small tree / sapling | Bend/crush/fall depending on class; slowdown/impact where relevant. | Local trunk/canopy damage; possible burn if type supports. | Fallen or damaged tree with new oriented visible footprint; large trunks may still obstruct. |
| Large mature tree | Resistant trunk, distinct from canopy overhang; may block or need more severe damage. | Damage/fall depending on rule, not every shot. | Fallen/broken trunk or blocked state. |
| Fence / hedge / wall | Light fence or hedge can break/crush; stone wall more resistant. | Local breach possible. | Breached segment has accurate gap and nearby remaining obstacle. |
| Tractor, cart, equipment | Push/crush/destroy light props per type; tank may slow. | Wreck/damaged appearance; selective fire. | Recognizably damaged original asset; no disappearance by default. |
| Windmill / water tower | Separate support footprint and overhanging visuals; strong/resistant or vulnerable by design. | Optional localized damage and collapse. | Future distinct states, not necessary in Phase 1–4. |
| Bridge | Deck supports tank while intact; rails/edges and approach geometry define clearance. | Future damage can remove support or block route if authorized. | State must change actual traversal, not just draw a broken deck over valid support; no bridge demolition requirement before its dedicated assignment. |
| Pillbox / defensive emplacement | Resistant solid structure. | Future combat rules govern damage. | May lose operation and/or structural integrity; passive target before AI. |

Crop and track terrain deformation is specified in [TERRAIN.md](TERRAIN.md); use the same world state and spatial change mechanism, not per-stalk rigid bodies. Wildlife/livestock should have appropriate fictional, non-graphic reactions if approved; exact behavior is undecided.

## 5. Art and verification contract

For each implemented family, document supported causes, thresholds, logical collision stages, local anchor/zone mapping, variant paths, fire/effect state and provenance. Use true 90° overhead art. A damaged roof variant with no altered collision is acceptable for a superficial stage **only when the declared state is still solid**. If a visible opening is intended to be passable, test that actual opening at the relevant hull width. No stale intact sprite or shadow under the wreck, and no ghost collision. Draw smoke/fire/debris in world space; camera changes rotate the world consistently.

A small damage experiment could compare what happens when the player rams and shoots the same barn from a reset state. Choose any additional checks for collision changes, repeated impacts, fire duration, or returning to the area when the task is assigned. [Proving ground](PROVING-GROUND.md)
