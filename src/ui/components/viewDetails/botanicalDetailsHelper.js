export function parseBotanicalDetails(flower, localMatch) {
  const rawName = flower?.botanical_name || flower?.botanicalName || (localMatch ? localMatch.botanical_name : '') || '';
  
  let genusName = 'N/A';
  let speciesName = 'sp.';
  if (rawName) {
    const cleaned = rawName.trim().replace(/^\[|\]$/g, '').replace(/[\\]/g, '');
    const parts = cleaned.split(/\s+/);
    genusName = parts[0] || 'N/A';
    if (parts.length > 1) {
      const second = parts[1].replace(/[,;.]/g, '');
      if (second === 'x' || second === '×') {
        speciesName = (parts[2] ? '× ' + parts[2].replace(/[,;.]/g, '') : 'sp.');
      } else if (!second.startsWith('(') && /^[a-z]/.test(second) && second.length > 1) {
        speciesName = second;
      } else if (second === 'sp' || second === 'sp.' || second === 'spp' || second === 'spp.') {
        speciesName = 'sp.';
      }
    }
  }

  const pType = flower?.plant_type || (localMatch ? localMatch.plant_type : '') || 'N/A';
  const frag = flower?.fragrance || (localMatch ? localMatch.fragrance : '') || 'N/A';
  const rawSeason = flower?.flowering_season || (localMatch ? localMatch.flowering_season : '') || 'N/A';
  const season = rawSeason !== 'N/A' ? rawSeason
    .replace(/\bJanuary\b/gi, 'Jan')
    .replace(/\bFebruary\b/gi, 'Feb')
    .replace(/\bMarch\b/gi, 'Mar')
    .replace(/\bApril\b/gi, 'Apr')
    .replace(/\bMay\b/gi, 'May')
    .replace(/\bJune\b/gi, 'Jun')
    .replace(/\bJuly\b/gi, 'Jul')
    .replace(/\bAugust\b/gi, 'Aug')
    .replace(/\bSeptember\b/gi, 'Sep')
    .replace(/\bOctober\b/gi, 'Oct')
    .replace(/\bNovember\b/gi, 'Nov')
    .replace(/\bDecember\b/gi, 'Dec') : 'N/A';
  const bloom = flower?.bloom_time || (localMatch ? localMatch.bloom_time : '') || 'N/A';
  const color = flower?.primary_color || (localMatch ? localMatch.primary_color : '') || 'N/A';

  const rawCommon = flower?.common_names || flower?.common_name || flower?.commonNames || (localMatch ? localMatch.common_names : '');
  const cNames = Array.isArray(rawCommon) ? rawCommon.join(', ') : (rawCommon || 'N/A');

  return {
    genus: genusName,
    species: speciesName,
    plantType: pType,
    fragrance: frag,
    floweringSeason: season,
    bloomTime: bloom,
    primaryColor: color,
    commonNames: cNames
  };
}

export function findFlowerVarieties(flower, localMatch, database) {
  const bName = flower?.botanical_name || flower?.botanicalName || (localMatch ? localMatch.botanical_name : '');
  if (!database || !bName) return [];
  const g = bName.split(' ')[0].toLowerCase();
  return database.filter(f => {
    const fName = f.botanical_name || f.botanicalName;
    return fName && fName.toLowerCase().startsWith(g);
  });
}
