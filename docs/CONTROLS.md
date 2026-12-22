# Iron Salvo — Controls and Camera

Status: requirements elaboration; proposed implementation details are labeled. See [DESIGN.md](../DESIGN.md) for authority.

## Established controls

| Platform | Control | Action |
|---|---|---|
| Mobile | Left joystick | Drive and steer hull. |
| Mobile | Right joystick drag | Aim turret. |
| Mobile | Tap right joystick center | Fire. |
| Desktop | Keyboard and mouse | Drive, aim and fire; exact bindings open. |
| All | Camera setting | Select north-up or hull-heading-up. |
| All | Ammunition (shell icon beside Fuel) | View current and maximum ammunition, or start or stop resupply. Select the icon again, select outside the menu, or press Escape to close it. Escape also cancels an active resupply. |
| Mobile | Portrait or landscape | Player may use either; controls overlay battlefield. |

The battlefield occupies the available viewport in both mobile orientations. A separate portrait control panel is superseded. Resize or rotation must preserve game state; reposition screen-space controls as needed. Exact layout and preference settings are open. Browser/OS orientation locking is not a guaranteed capability and is not necessary for responsive layout.

## Hull, turret and camera

The hull has a world heading. The turret has an angle relative to the hull. Absolute firing heading is their wrapped sum. Both rotate continuously rather than in fixed directional frames. A heading-up camera rotates with the hull, not the turret. North-up leaves the world orientation fixed. Camera switching must not alter simulation state.

Relative angle storage is an established decision, but stabilization/aim-retention behavior when the hull turns remains open. The right joystick may be interpreted as a directional aim target; determine the intended reference frame and movement response before implementing it. If input is screen-relative, transform it into the world and then hull-relative target using the current camera angle. Apply the inverse camera transform to mouse targets if using point-to-aim. Do not infer stabilization solely from the relative angle representation.

## Center tap versus aim drag (proposed implementation)

A gesture should be classified as either a center tap or an aim drag, not both. A short release inside the central tap region with negligible movement may trigger one fire command. Once a gesture qualifies as a drag, releasing it should not fire. The exact tap time, radius, movement threshold, dead zones and hold-to-fire behavior are open. These are proposals to prevent accidental shots, not an approved change to the fire control.

Support simultaneous drive and aim gestures by tracking pointer identity. Handle pointer cancellation, loss of focus, viewport changes and release without leaving a stuck input. Keep controls screen-space in both camera modes. Exact keyboard bindings (WASD and mouse were suggested), zoom, control size, opacity, haptics and alternative input devices are open.

## Verification when in scope

Test arbitrary hull headings and relative turret angles, wraparound, both camera modes, both orientations, input transform correctness, simultaneous input, center taps, drag release and cancellation. Verify actual simulation state and rendered behavior, not merely HUD labels. See [TESTING.md](TESTING.md).
