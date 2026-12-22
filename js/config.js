// World units are gameplay pixels at desktop zoom. Rates are per second.
const tuning = {
  camera: { follow: 6, lead: 74, maxDpr: 2 },
  input: { deadZone: .15, tapRadius: 20, tapMovement: 11, tapTime: 330 },
};
const terrainProfiles = Object.create(null);
const weaponProfiles = Object.create(null);
const ammunitionProfiles = Object.create(null);
