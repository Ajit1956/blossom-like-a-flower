export function cleanCommonName(name) {
  if (!name) return '';
  let cleaned = name.replace(/\(?\s*subfamily\s+[^)]+\)?/gi, '');
  cleaned = cleaned.replace(/Rose\s*-\s*of\s*-\s*China/gi, 'Rose of China');
  cleaned = cleaned.replace(/Golden-shower tree/gi, 'Golden shower tree');
  cleaned = cleaned.replace(/Chinese-lantern/gi, 'Chinese lantern');
  cleaned = cleaned.replace(/Night-blooming cereus/gi, 'Night blooming cereus');
  cleaned = cleaned.replace(/^[\s;,.-]+/, '').replace(/[\s;,.-]+$/, '').trim();
  return cleaned;
}

export function buildEnglishCommonNamesList(targetDb, flowerScope, RANK_MAP_225, ITEM_MAP_225, englishCommonNamesIndex) {
  if (!targetDb || !targetDb.length) return [];

  const dbMap = new Map();
  targetDb.forEach(f => {
    const fid = String(f.id).trim();
    dbMap.set(fid, f);
    dbMap.set(fid.padStart(3, '0'), f);
    dbMap.set(fid.replace(/^0+/, ''), f);
  });

  if (flowerScope === 'common') {
    const nameToDataMap = new Map();

    targetDb.forEach(f => {
      const fid = String(f.id).trim();
      const fid3 = fid.padStart(3, '0');
      const fidClean = fid.replace(/^0+/, '');
      const rank = RANK_MAP_225.get(fid) ?? RANK_MAP_225.get(fid3) ?? RANK_MAP_225.get(fidClean) ?? 9999;
      const item225 = ITEM_MAP_225.get(fid) || ITEM_MAP_225.get(fid3) || ITEM_MAP_225.get(fidClean);

      const mName = (f.mothers_name || f.mothersName || '').toLowerCase().trim();
      const bName = (f.botanical_name || f.botanicalName || '').toLowerCase().trim();

      const rawFields = [
        item225?.english_common_name,
        f.common_names,
        f.common_name,
        f.english_common_name
      ];

      const namesSet = new Set();
      rawFields.forEach(raw => {
        if (!raw) return;
        const parts = (typeof raw === 'string' ? raw.split(/;\s*|,\s*/) : Array.isArray(raw) ? raw : []).map(p => cleanCommonName(p)).filter(Boolean);
        parts.forEach(p => namesSet.add(p));
      });

      namesSet.forEach(engName => {
        const lower = engName.toLowerCase();
        if (lower !== mName && lower !== bName) {
          const key = lower;
          if (!nameToDataMap.has(key)) {
            const displayName = engName.charAt(0).toUpperCase() + engName.slice(1);
            nameToDataMap.set(key, { name: displayName, flowers: [], rank });
          }
          const entry = nameToDataMap.get(key);
          if (rank < entry.rank) entry.rank = rank;
          if (!entry.flowers.some(existing => String(existing.id) === String(f.id))) {
            entry.flowers.push(f);
          }
        }
      });
    });

    const set1 = [];
    const set2 = [];
    Array.from(nameToDataMap.values()).forEach(data => {
      const item = {
        key: data.name,
        name: data.name,
        count: data.flowers.length,
        flowers: data.flowers,
        rank: data.rank
      };
      if (data.rank <= 175) {
        set1.push(item);
      } else {
        set2.push(item);
      }
    });

    set1.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
    set2.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));

    return [...set1, ...set2];
  }

  // flowerScope === 'all' -> Combine englishCommonNamesIndex with all common_names in targetDb
  const nameToFlowersMap = new Map();
  const nameMap = englishCommonNamesIndex?.name_to_flower_ids || {};
  Object.keys(nameMap).forEach(rawCName => {
    const cName = cleanCommonName(rawCName);
    if (!cName) return;
    const ids = nameMap[rawCName] || [];
    const flowers = ids
      .map(id => {
        const sId = String(id).trim();
        return dbMap.get(sId) || dbMap.get(sId.padStart(3, '0')) || dbMap.get(sId.replace(/^0+/, ''));
      })
      .filter(Boolean);

    if (flowers.length > 0) {
      const key = cName.toLowerCase();
      if (!nameToFlowersMap.has(key)) {
        nameToFlowersMap.set(key, { name: cName, flowers: [] });
      }
      const entry = nameToFlowersMap.get(key);
      flowers.forEach(f => {
        if (!entry.flowers.some(existing => String(existing.id) === String(f.id))) {
          entry.flowers.push(f);
        }
      });
    }
  });

  // Directly extract all common_names from targetDb flowers
  targetDb.forEach(f => {
    const raw = f.common_names || f.common_name;
    if (!raw) return;
    const parts = (typeof raw === 'string' ? raw.split(/;\s*|,\s*/) : Array.isArray(raw) ? raw : []).map(p => cleanCommonName(p)).filter(Boolean);
    parts.forEach(cName => {
      const lower = cName.toLowerCase();
      const mName = (f.mothers_name || f.mothersName || '').toLowerCase().trim();
      const bName = (f.botanical_name || f.botanicalName || '').toLowerCase().trim();
      if (lower !== mName && lower !== bName) {
        if (!nameToFlowersMap.has(lower)) {
          const displayName = cName.charAt(0).toUpperCase() + cName.slice(1);
          nameToFlowersMap.set(lower, { name: displayName, flowers: [f] });
        } else {
          const entry = nameToFlowersMap.get(lower);
          if (!entry.flowers.some(existing => String(existing.id) === String(f.id))) {
            entry.flowers.push(f);
          }
        }
      }
    });
  });

  const list = Array.from(nameToFlowersMap.values()).map(entry => ({
    key: entry.name,
    name: entry.name,
    count: entry.flowers.length,
    flowers: entry.flowers
  }));

  return list.sort((a, b) => a.name.localeCompare(b.name));
}
