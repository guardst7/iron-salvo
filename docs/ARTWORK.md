# Iron Salvo — World and Artwork

Status: established constraints and proposed asset workflow. No asset set or art style is approved beyond the baseline in [DESIGN.md](../DESIGN.md).

## Visual objective

Create detailed, cohesive, original 2D artwork suitable for a scrolling tank game. Both realistic and illustrated Blackwater Bay-like art remain valid candidates. Visual quality is a primary requirement, not something to postpone after gameplay implementation. Concept images are design references only, not usable world assets or proof of runtime quality.

Use true overhead artwork for every world asset, with a 90-degree view perpendicular to the ground. The requirement covers vehicles, buildings, vegetation, terrain, props, bridges, fences, and future infrastructure. Use textures, material wear, lighting, scale, and ground shadows for depth. The physical world remains 2D.

## Authoritative orientation

Compose and inspect the artwork in north-up world space. Show building roof planes, roof details and chimney tops. Show tree crowns and ground vegetation from above. Keep bridge decks, rail tops and abutments aligned to both approaches. Plan-view sprites may rotate where needed for placement and function. Define lighting and cast-shadow offsets in world space and rotate that space with the camera. Keep directional ground shadows separate from freely rotating sprite art where practical.

The bridge and fence sprites are horizontal plan views in their source images. Their placement angle is a clockwise rotation in world space. The bridge is 243 by 94 world units, with road alignment derived from its axis and both entrances. See the [native image-generation prompts](../art-source/ORIENTATION-PROMPTS.md).

River Farms uses different settlement layouts according to function. At the west farm, an access lane serves the equipment yard and barn. The farmhouse and small domestic outbuildings occupy separate ground. In the north village, shops sit closer to the main street and the chapel sits off the village green. The woodland cabin and its outbuildings sit back from a narrow spur. These relationships draw on documented working farmyards and villages with street frontage and a common. [National Park Service farmyard reference](https://npgallery.nps.gov/NRHP/GetAsset/NRHP/64500700_text#page=20) · [National Park Service village reference](https://irma.nps.gov/DataStore/FileSource/Get/2303362?filename=Waterford_Historic_District_NHL_SecFinal_2023-12-11_508.pdf#page=64) · [Village common reference](https://npgallery.nps.gov/GetAsset/fd29ee9d-19a6-44ee-9745-9c1b56f60b2f/#page=9)

Keep the overhead bounds of structures and scenery outside the road and path strokes. Give equipment its own yard or loading space. Bridge decks occupy their crossings by design. The new buildings and equipment are individually reusable sprites. See the [settlement source prompts](../art-source/SETTLEMENT-PROMPTS.md).

The house, barn and shed use centered roof footprints. Conifer, rocks, reeds and flower tufts now use new plan-view sprites. The original overhead hull, turret, ground textures, broadleaf canopy variants, shrub, bridge, and fence remain in use. The new sprites and their [source prompts](../art-source/TRUE-OVERHEAD-PROMPTS.md) are separate from the historical angled crops.

## Asset families (candidate inventory, not a release scope)

| Family | Intended representation |
|---|---|
| Tank | Separate overhead hull/tracks and matching transparent turret/barrel, aligned at the turret mount. |
| Ground | Reusable grass, dirt, mud, sand, rock and road textures as required by approved terrain. |
| Water | Ground-plane river/water visuals and banks; optional animated surface effect. |
| Vegetation | Separate overhead tree canopies, bushes and ground cover with separate collision footprints. |
| Structures | Houses, barns, bunkers, bases, bridges, fences and walls as needed. |
| Damage and effects | Damaged variants, debris, shadows, tracks, dust, smoke and explosions when applicable. |
| UI | Original coherent HUD, controls, menus and icons. |
| Audio | Original generated or synthesized sounds when audio scope is approved. |

## Proposed reusable asset contract

For each asset, record a stable identifier, file path, pixel dimensions, intended world size, pivot/anchor coordinates, transparency requirements, visual layer, collision footprint where relevant, variant relationship and provenance. For tanks, document hull orientation, turret mounting point and turret pivot; shadows should not be irreversibly baked in a way that causes visibly inconsistent rotation. A suggested canonical orientation is forward toward image top, subject to the selected coordinate convention. Pixel dimensions and naming patterns are not prescribed until the actual renderer and asset needs are established.

## Proposed creation process

1. Confirm the development session has actual native image-generation capability when required. A skill document alone is not proof.
2. Generate reusable individual assets in the chosen style rather than another composite screenshot; keep source/provenance and processed outputs as appropriate.
3. Check transparency, edges, consistent lighting, perspective, scaling, aligned turret mount and visual coherence. Process images programmatically where useful; do not replace required high-quality artwork with primitive drawings.
4. Render the assets in the actual game coordinate/camera system at gameplay scale. Exercise arbitrary hull and turret headings and both camera orientations when relevant. Check seams, layering, readability and repeated placement.
5. Record actual rendered evidence, defects and limits. Final aesthetic acceptance belongs to the owner; do not require the owner to create or fix assets.

No third-party asset packs, paid generation services or owner-performed modeling/artwork are authorized. If required generation is unavailable or the quality objective fails, stop dependent work and report evidence rather than inventing a substitute direction. Do not create a new asset factory, extensive toolchain or broad world prototype without a task that justifies it.

## Damage and environmental variant contract (proposed)

When an interaction task is authorized, preserve the detailed true-90-degree style, north-up composition and existing asset scale. Generate one convincing end-to-end family before creating bulk variants. Use matching pivot, footprint, dimensions and lighting across intact, progressively damaged, crushed/impact-damaged, burned and ruined states as applicable; a variety of typed local overlays and a few matched variants can avoid combinatorial art. Keep artwork aligned with logical blocking sections and traversal openings. Show fallen trees from directly overhead, with the trunk/canopy and revised collider placed in world space. A crushed tractor should remain recognizable; a burned ruin should not leave an intact cached shadow. Fire and smoke are separate animated effects, not a substitute for the changed asset.

For crops and tracks, use cohesive overhead textures, row-direction variation, flattened plants and disturbed ground. Preserve untouched rows, draw changes along actual swept tracks, layer muddy tracks and crop scars below the tank with appropriate overlap. Candidate narrow farm tracks use paired ruts with grassy centers; established roads and yards have widths that read correctly for vehicle scale. Use actual roadway/field geometry rather than painting imaginary collisions. Metal windmill, water tower, livestock and wildlife are future candidates; do not generate them in a physics-only task.

Record asset provenance and actual art-to-state mapping: original asset, size, pivot, variant, damage zone/footprint, shadow/layer behavior, effects anchor. Inspect the original and changed states at gameplay scale in north-up and rotated views, then mobile emulation as in scope. Visual approval remains with the owner. See [DESTRUCTION.md](DESTRUCTION.md) and [TERRAIN.md](TERRAIN.md).

## Outstanding decisions

French countryside after D-Day is the owner’s setting direction under consideration; final art style, historical specificity, exact asset list, visual scale, texture resolution, palettes, lighting treatment, animation details and destruction variants remain open. The previously generated mockups contain some oblique environmental perspective and are not evidence of actual game rendering. The failed procedural 3D prototype is not the foundation of this project.
