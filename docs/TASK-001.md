# Task 001 implementation notes

## Blackwater Bay reuse

The reference checkout at `C:\Repos\blackwater-bay-enhanced-v2` was inspected read-only. Task 001 adapts Canvas 2D code and patterns from `Blackwater_Bay.html`.

| Reference | Iron Salvo adaptation |
|---|---|
| `worldToScreen`, `screenToWorld`, `updateCamera`, `resizePlayfield` | Paired transforms around the viewport center, hull-heading-up viewport rotation, followed world position, DPR cap, and narrower portrait zoom. The world holds north-zero headings, independent turret state, and a single tank across view changes. |
| `Ship.update` and `Ship.draw` | Delta-time speed convergence and centered rotated sprites. The tank can reverse and pivot in place. Wind, ship drag and naval steering factors are specific to the reference. The turret adds its own pivot and local rotation. |
| `frame`, `drawIslands`, `drawWorldWater` | One continuous frame loop and camera transform, rotated depth sorting, textured banks and layered environmental shadows. The ground is composed once locally from material sprites, and elevated props are drawn in depth order each frame. |
| `steerFromPointer`, `releaseHelm`, pointer events and coarse-pointer layout | Radial dead zone and pointer capture with release and cancellation. Each stick tracks its own pointer. Aim uses the actual camera transform and a center tap can issue one shot. |
| `config/gameplay.json`, `assets/pwa/`, `build-site.cjs` | Configuration separation informs `config.js`. Installation, offline caching and deployment packaging remain product work outside this demonstration. |

The tank and environment sprites are newly generated for Iron Salvo. The available reference art was ship- and pirate-specific for these purposes, so no Blackwater Bay PNGs, fonts or other third-party material were copied. The generated atlases, prompts and crop coordinates are under `art-source/`, and `tools/prepare-art.ps1` generates the individual runtime PNGs.

## Provisional demonstration choices

The hand-placed river crossing and farmyards use muted painted materials and an original overhead tank. The rendering uses locally generated textures, baked fixed shadows, responsive controls and a 2D transform. This build supports demonstration shots with a visible tracer and muzzle flash. Terrain and structures are visual scenery, and the tank is bounded by the map edges. Combat rules, terrain collision, release packaging and production PWA behavior remain future assignments.

The asset contract is north-facing hull and turret, with the pivot and canvas sizes in `config.js`. Texture swatches are reflected at repeat edges; prop dimensions, scale variation, anchor and layering live in `battlefield.js`. Runtime artwork has its own files under `assets/`, so the scene does not depend on a flattened battlefield image.

The shipped renderer caches shadow sprites from the originals' alpha and reuses those for the ground pass and tank. The road and river use softened blends. This preserves readable terrain boundaries, with softer detail than the painted structure and tank assets.
