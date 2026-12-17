// World units are gameplay pixels at desktop zoom. Rates are per second.
const tuning = {
  tank: { forward: 159, reverse: 91, acceleration: 246, braking: 312, turn: 1.95, aim: 4.7 },
  roadSpeedMultiplier: 168 / 159,
  grassHandling: { speed: .70, acceleration: .62, braking: .90, turn: .85 },
  camera: { follow: 6, lead: 74, maxDpr: 2 },
  input: { deadZone: .15, tapRadius: 20, tapMovement: 11, tapTime: 330 },
  hull: { width: 62.5, height: 104, pivotX: .5, pivotY: .502, mountY: -4 },
  hullFootprint: { width: 61, length: 100 },
  tankWater: { wadingDepth: .72, unsupportedTracks: 4, sinkDelay: .36 },
  turret: { width: 33.5, height: 76.5, pivotX: .503, pivotY: .767, muzzle: 57 },
};
