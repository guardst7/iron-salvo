// Stable IDs stay in code; type properties, artwork references, and collision
// footprints are loaded from per-entity definition.json files before map build.
const buildingTypeIds = Object.freeze([
  'house', 'barn', 'shed', 'store', 'inn', 'chapel', 'town-cottage', 'workshop', 'market-shed',
  'slate-farmhouse', 'red-barn', 'cabin', 'privy', 'machine-shed', 'granary',
  'field-workshop-tent', 'field-canvas-tent', 'field-medical-tent', 'field-large-tent', 'field-guard-shack',
  'field-armory',
]);
const mapObjectTypeIds = Object.freeze([
  'oak', 'gold-tree', 'conifer', 'shrub', 'rocks', 'reeds', ...buildingTypeIds,
  'bridge-overhead', 'fence-overhead', 'tuft', 'red-tractor', 'green-tractor', 'farm-wagon',
  'hay-bales', 'water-trough', 'supply-crates', 'civilian-sedan', 'civilian-saloon',
  'civilian-lorry', 'fuel-truck', 'maintenance-truck', 'ammunition-truck', 'engineer-truck', 'light-tank',
  'field-jeep', 'field-wrecker', 'field-recovery-rig', 'bridgelayer', 'field-fuel-drums', 'field-tools',
  'field-cargo', 'field-sandbags', 'field-fuel-pump', 'field-bulk-fuel-tank',
]);
const mapObjectTypes = Object.fromEntries(mapObjectTypeIds.map(id => [id, { id }]));
