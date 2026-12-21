const battlefields = new Map();

function registerBattlefield(map) {
  if (battlefields.has(map.id)) throw new Error(`Duplicate battlefield ID: ${map.id}`);
  battlefields.set(map.id, map);
}

if (new URLSearchParams(location.search).has('verify')) {
  for (const map of globalThis.ironSalvoTestMaps ?? []) registerBattlefield(map);
}
