export function buildRegionalCommonNamesList(targetDb, selectedQuality, RANK_MAP_225, ITEM_MAP_225) {
  if (!targetDb || !selectedQuality || selectedQuality === 'English') return [];

  const getPrimaryName = (raw) => {
    if (!raw) return '';
    let str = '';
    if (Array.isArray(raw)) {
      str = raw[0] || '';
    } else if (typeof raw === 'string') {
      str = raw.split(';')[0].split(',')[0];
    }
    return str.trim();
  };

  if (selectedQuality === 'French') {
    const nameToDataMap = new Map();
    targetDb.forEach(f => {
      const fid = String(f.id).trim();
      const fid3 = fid.padStart(3, '0');
      const fidClean = fid.replace(/^0+/, '');
      const rank = RANK_MAP_225.get(fid) ?? RANK_MAP_225.get(fid3) ?? RANK_MAP_225.get(fidClean) ?? 9999;
      const item225 = ITEM_MAP_225.get(fid) || ITEM_MAP_225.get(fid3) || ITEM_MAP_225.get(fidClean);

      const primaryFrench = getPrimaryName(item225?.french_common_name || f.french_common_name || f.french_name);
      if (primaryFrench) {
        if (!nameToDataMap.has(primaryFrench)) {
          nameToDataMap.set(primaryFrench, { flowers: [], rank });
        }
        const entry = nameToDataMap.get(primaryFrench);
        if (rank < entry.rank) entry.rank = rank;
        if (!entry.flowers.some(existing => String(existing.id) === String(f.id))) {
          entry.flowers.push(f);
        }
      }
    });

    const set1 = [];
    const set2 = [];
    Array.from(nameToDataMap.entries()).forEach(([name, data]) => {
      const item = {
        key: name,
        name,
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

  const targetLang = selectedQuality.toLowerCase();
  const set1Map = new Map(); // Traditional Authentic Indian (Ranks 1 to 175)
  const set2Map = new Map(); // Introduced Exotic Garden Flowers (Ranks 176 to 225)

  targetDb.forEach(f => {
    const fid = String(f.id).trim();
    const fid3 = fid.padStart(3, '0');
    const fidClean = fid.replace(/^0+/, '');
    const rank = RANK_MAP_225.get(fid) ?? RANK_MAP_225.get(fid3) ?? RANK_MAP_225.get(fidClean) ?? 999;
    const isSet1 = rank <= 175;

    const item225 = ITEM_MAP_225.get(fid) || ITEM_MAP_225.get(fid3) || ITEM_MAP_225.get(fidClean);
    let regObj = f.regional_names;
    const langData = regObj ? regObj[targetLang] : null;

    let primary = langData ? (langData.primary || langData.primary_name || '') : '';
    let primaryTranslit = langData ? (langData.transliteration || langData.primary_transliteration || '') : '';

    if (!primary && !primaryTranslit && item225) {
      primary = item225[`${selectedQuality} Primary Name`] || '';
      primaryTranslit = item225[`${selectedQuality} Primary Transliteration`] || '';
    }

    let displayName = primary || primaryTranslit;
    let translit = primary ? primaryTranslit : '';

    if (!displayName && !isSet1) {
      const eng = f.common_names || f.common_name || (item225 ? item225.english_common_name : '');
      if (eng) {
        displayName = Array.isArray(eng) ? eng[0] : eng.split(';')[0].split(',')[0].trim();
        translit = 'Introduced Exotic';
      }
    }

    if (!displayName) return;

    const key = displayName + (translit ? ` (${translit})` : '');
    const targetMap = isSet1 ? set1Map : set2Map;

    if (!targetMap.has(key)) {
      targetMap.set(key, { name: displayName, transliteration: translit, flowers: [], rank });
    }
    if (!targetMap.get(key).flowers.some(existing => String(existing.id) === String(f.id))) {
      targetMap.get(key).flowers.push(f);
    }
  });

  const list1 = Array.from(set1Map.entries())
    .map(([key, data]) => ({ key, name: data.name, transliteration: data.transliteration, count: data.flowers.length, flowers: data.flowers, rank: data.rank }))
    .sort((a, b) => a.rank - b.rank || (a.transliteration || a.name).localeCompare(b.transliteration || b.name));

  const list2 = Array.from(set2Map.entries())
    .map(([key, data]) => ({ key, name: data.name, transliteration: data.transliteration, count: data.flowers.length, flowers: data.flowers, rank: data.rank }))
    .sort((a, b) => a.rank - b.rank || (a.transliteration || a.name).localeCompare(b.transliteration || b.name));

  return [...list1, ...list2];
}
