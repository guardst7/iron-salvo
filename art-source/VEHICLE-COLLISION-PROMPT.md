# Vehicle collision decals

Built-in ImageGen produced the [transparent overhead atlas](vehicle-collision-atlas.png). The three runtime PNGs are transparent crops of the atlas. The renderer rotates and clips the metal decals to the vehicle body and fits the glass decal to the vehicle's glazing.

| Runtime PNG | Atlas crop (x, y, width, height) |
| --- | --- |
| `vehicle-end-crush.png` | 0, 235, 711, 247 |
| `vehicle-side-crush.png` | 738, 277, 712, 160 |
| `vehicle-glass-cracks.png` | 1600, 180, 493, 302 |

## Generation prompt

Generate original production sprites for a realistic painterly 1940s rural France tank game. Orthographic 90 degree overhead, directly looking down. One wide transparent atlas, THREE separate decals in a single row with very large completely transparent gutters, all centered at x=16.7%,50%,83.3%, vertically centered. Left: a broad horizontal strip of bent crumpled dull sheet metal after a vehicle bumper hit, wave-shaped sharp compression ridges, scraped edges, no holes, neutral muted charcoal and pale silver highlights so can overlay a colored body. Middle: long shallow horizontal crease with scrapes and folded gray steel, asymmetric and thin, to decal a vehicle side, no holes. Right: thin ivory spiderweb safety-glass fracture lines, several branching cracks, transparent in empty spaces, no frame or glass background, realistically fine. High-contrast authentic details readable on a tiny overhead game sprite. All decals isolated, transparent outside every graphic, no text, no vehicles, no colored backgrounds, no perspective, no environmental cast shadow. Each decal stays fully inside its own third of the canvas.
