# Starting red tractor interaction

The first movable object is the existing red tractor beside the starting barn in River Farms. Its map ID remains stable as its runtime position, heading, and condition change. Reloading restores its original placement.

| Step | Design | Planned verification |
|---|---|---|
| Shove | A tank transfers movement into the tractor along the contact direction. A glancing or off-center impact adds some turn. The tractor coasts briefly and settles with drag. Sweep its footprint against solid buildings, the tank, and map bounds. Allow the tank to keep advancing when the tractor yields. | Drive slowly into it and measure travel while it stays upright. Push it against the standing barn and verify that neither vehicle crosses the wall or ends up overlapping the other. |
| Tip | A hard, off-center or glancing impact raises the probability of a rollover. Make one random decision per impact episode. Slow pushing keeps it upright. A tipped tractor keeps its position and uses overhead side-on art as seen from directly above. Its low, adjusted footprint remains pushable. | Reproduce the same hard hit with controlled low and high random draws. Verify the upright and tipped results and that the hit can displace and turn the tractor. |
| Shell hit | A cannon hit on the current footprint triggers one brief animated explosion, then leaves a dark wreck at that location. The wreck remains a low, pushable obstacle and can intercept a later shot without detonating again. | Fire using normal mouse input at the moved tractor. Verify the explosion changes over time and ends, the wreck stays at the same pose, and shooting the old position leaves the tractor alone. |

Keep the upright sprite and intact River Farms appearance for the before-and-after comparison. Move the shadow out of the raster cache when the tractor first moves or changes condition. The sprite, its moving shadow, and its collision footprint then use the same runtime pose. The first assignment proved the starting red tractor. The subsequent map rollout extends the same movement to all red and green tractors and to carts with lighter handling. [Rollout art and prompts](../art-source/OBJECT-ROLLOUT-PROMPTS.md)

## First implementation

The upright tractor gains a short coast and turn from tank contact, with more drag in its tipped and wrecked states. An impact becomes eligible to tip an upright tractor at a tank speed of 95 world units per second and a normal approach speed of at least 25. The chance rises with speed, the sideways component, and how far off-center the contact is. A continuous push shares one roll until it separates long enough to count as a new impact. Cannon hits turn the tractor into a wreck immediately, with a flame and smoke burst that fades over about 1.1 seconds.

The movement model uses swept 2D rectangles and bounded rotation. This keeps the tank and tractor from interpenetrating in the verified scenarios and gives the side-on tractor and wreck footprints that follow their heading. [Playtest captures](../evidence/tractor-interaction/) · [Generated art and prompt](../art-source/TRACTOR-DAMAGE-PROMPT.md)
