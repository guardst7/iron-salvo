// Building footprints are [left, top, right, bottom] fractions of the sprite.
// Use separate rectangles for wings so their outside corners remain open.
const buildingFootprints = {
  house: [[.025, .025, .975, .975]],
  barn: [[.025, .05, .975, .95]],
  shed: [[.04, .035, .94, .96]],
  store: [[.045, .035, .95, .88]],
  inn: [[.04, .085, .745, .79], [.745, .40, .97, .79], [.20, .72, .55, .94]],
  chapel: [[.325, .035, .67, .965], [.04, .31, .96, .64]],
  'town-cottage': [[.055, .10, .95, .82], [.62, .80, .92, .91]],
  workshop: [[.035, .04, .96, .62], [.49, .60, .96, .955]],
  'market-shed': [[.045, .105, .955, .88]],
  'slate-farmhouse': [[.055, .10, .94, .62], [.055, .60, .44, .96]],
  'red-barn': [[.025, .025, .975, .975]],
  cabin: [[.055, .10, .945, .82], [.27, .80, .74, .975]],
  privy: [[.075, .095, .91, .85]],
  'machine-shed': [[.035, .035, .96, .61], [.50, .59, .96, .955]],
  granary: [[.065, .105, .94, .89]],
  'field-workshop-tent': [[.055, .03, .945, .97]],
  'field-canvas-tent': [[.055, .03, .945, .97]],
  'field-medical-tent': [[.055, .03, .945, .97]],
  'field-guard-shack': [[.015, .04, .75, .96]],
};

const mapObjectTypes = Object.freeze(Object.fromEntries([
  ...['oak', 'gold-tree', 'conifer', 'shrub', 'rocks', 'reeds'].map(id =>
    [id, Object.freeze({ id, building: false, rotates: false })]),
  ...Object.entries(buildingFootprints).map(([id, footprints]) =>
    [id, Object.freeze({ id, building: true, rotates: false, footprints })]),
  ...['bridge-overhead', 'fence-overhead', 'tuft', 'red-tractor', 'green-tractor',
    'farm-wagon', 'hay-bales', 'water-trough', 'supply-crates', 'civilian-sedan', 'civilian-saloon',
    'civilian-lorry', 'fuel-truck', 'maintenance-truck', 'engineer-truck', 'light-tank',
    'field-jeep', 'field-wrecker', 'field-recovery-rig',
    'field-fuel-drums', 'field-tools', 'field-cargo', 'field-sandbags'].map(id =>
    [id, Object.freeze({ id, building: false, rotates: true })]),
]));
