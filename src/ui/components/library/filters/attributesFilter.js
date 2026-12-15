import localFlowerData from '../../../../../assets/data/flower_data.json';

export const COLOR_FAMILY_MAP = {
  'white': ['white'],
  'yellow': ['yellow', 'golden yellow'],
  'orange': ['orange'],
  'red': ['red', 'maroon'],
  'pink': ['pink', 'rose'],
  'purple': ['purple', 'violet', 'lavender', 'magenta', 'mauve', 'blue', 'blue violet'],
  'green': ['green']
};

export function matchesColorFamily(flowerColor, selectedColorFamily) {
  if (!flowerColor || !selectedColorFamily) return false;
  const targetFamily = selectedColorFamily.trim().toLowerCase();
  const fColor = flowerColor.trim().toLowerCase();

  const allowedShades = COLOR_FAMILY_MAP[targetFamily] || [targetFamily];
  return allowedShades.some(shade => fColor === shade || fColor.includes(shade));
}

export const SEASON_MAP = {
  'all year round': ['year-round'],
  'round the year': ['year-round'],
  'spring': ['spring'],
  'summer': ['summer'],
  'monsoon / autumn': ['autumn', 'monsoon'],
  'autumn': ['autumn'],
  'winter': ['winter'],
  // Legacy month range support
  'dec - apr': ['winter', 'spring'],
  'dec - may': ['winter', 'spring'],
  'mar - may': ['spring'],
  'feb - may': ['winter', 'spring'],
  'mar - jun': ['spring', 'summer'],
  'may - aug': ['summer'],
  'jun - sep': ['summer', 'autumn'],
  'aug - feb': ['autumn', 'winter'],
  'nov - mar': ['winter'],
  'sep - dec': ['autumn', 'winter'],
  'aug - dec': ['autumn', 'winter'],
};

export function matchesFloweringSeason(flowerSeason, selectedOption) {
  if (!flowerSeason || !selectedOption) return false;
  const fs = flowerSeason.toLowerCase().trim();
  const opt = selectedOption.toLowerCase().trim();

  const isFlowerYearRound = fs.includes('year-round') || fs.includes('round the year') || fs.includes('all year');
  const isTargetYearRound = opt.includes('round') || opt.includes('year');

  // If user selected "All Year Round" / "Round the year", match ONLY flowers recorded as year-round
  if (isTargetYearRound) {
    return isFlowerYearRound;
  }

  // If user selected a specific season, strictly EXCLUDE year-round flowers
  if (isFlowerYearRound) {
    return false;
  }

  // Check exact mapped season sets
  const mappedSeasons = SEASON_MAP[opt];
  if (mappedSeasons && mappedSeasons.length > 0) {
    return mappedSeasons.some(s => fs.includes(s));
  }

  // Fallback for single season queries
  if (opt.includes('spring') && fs.includes('spring')) return true;
  if (opt.includes('summer') && fs.includes('summer')) return true;
  if ((opt.includes('autumn') || opt.includes('monsoon')) && (fs.includes('autumn') || fs.includes('monsoon'))) return true;
  if (opt.includes('winter') && fs.includes('winter')) return true;

  return false;
}

export function matchesBloomTime(flowerBloomTime, selectedOption) {
  if (!flowerBloomTime || !selectedOption) return false;
  const bt = flowerBloomTime.toLowerCase().trim();
  const opt = selectedOption.toLowerCase().trim();

  if (opt.includes('evening') || opt.includes('night')) {
    // Nocturnal / dusk-to-dawn bloomers
    return bt.includes('night') || bt.includes('evening') || bt.includes('sunset') || bt.includes('dawn');
  }

  if (opt.includes('morning')) {
    // Specific morning bloomers
    return bt.includes('morning') || bt.includes('noon');
  }

  if (opt.includes('day')) {
    // Full day bloomers
    return bt.includes('day');
  }

  return bt.includes(opt);
}

export function filterAttributes(database, selectedQuality, flowerScope, commonFlowerIdsSet) {
  if (!database || !selectedQuality) return [];

  const sq = selectedQuality.toLowerCase();
  let attrMatches = [];

  // Color filters matching ground-truth primary_color via perceptual families
  const isColorOption = !!COLOR_FAMILY_MAP[sq];
  const primaryMatches = isColorOption
    ? database.filter(f => {
        const fid = String(f.id || '').padStart(3, '0');
        const localMatch = (localFlowerData || []).find(lm => String(lm.id || '').padStart(3, '0') === fid);
        const pColor = (f.primary_color || (localMatch ? localMatch.primary_color : '')).trim();
        return matchesColorFamily(pColor, sq);
      })
    : [];

  if (primaryMatches.length > 0) {
    attrMatches = primaryMatches.sort((a, b) => (a.mothers_name || '').localeCompare(b.mothers_name || ''));
  } else if (['fragrant', 'highly fragrant', 'lightly fragrant', 'faintly fragrant', 'not fragrant', 'not recorded'].includes(sq)) {
    attrMatches = database.filter(f => {
      const fid = String(f.id || '').padStart(3, '0');
      const localMatch = (localFlowerData || []).find(lm => String(lm.id || '').padStart(3, '0') === fid);
      const frag = (f.fragrance || (localMatch ? localMatch.fragrance : '') || '').trim().toLowerCase();
      return frag === sq;
    }).sort((a, b) => (a.mothers_name || '').localeCompare(b.mothers_name || ''));
  } else if (sq === 'tree') {
    attrMatches = database.filter(f => (f.plant_type || '').toLowerCase() === 'tree').sort((a, b) => (a.mothers_name || '').localeCompare(b.mothers_name || ''));
  } else if (sq === 'small tree') {
    attrMatches = database.filter(f => (f.plant_type || '').toLowerCase() === 'small tree').sort((a, b) => (a.mothers_name || '').localeCompare(b.mothers_name || ''));
  } else if (sq === 'shrub / small tree') {
    attrMatches = database.filter(f => (f.plant_type || '').toLowerCase() === 'shrub / small tree').sort((a, b) => (a.mothers_name || '').localeCompare(b.mothers_name || ''));
  } else if (sq === 'shrub') {
    attrMatches = database.filter(f => (f.plant_type || '').toLowerCase() === 'shrub').sort((a, b) => (a.mothers_name || '').localeCompare(b.mothers_name || ''));
  } else if (sq === 'herb') {
    attrMatches = database.filter(f => (f.plant_type || '').toLowerCase() === 'herb').sort((a, b) => (a.mothers_name || '').localeCompare(b.mothers_name || ''));
  } else if (sq.includes('vine') || sq.includes('climber')) {
    attrMatches = database.filter(f => {
      const pt = (f.plant_type || '').toLowerCase();
      return pt === 'vine / climber' || pt.includes('vine') || pt.includes('climber');
    }).sort((a, b) => (a.mothers_name || '').localeCompare(b.mothers_name || ''));
  } else if (sq === 'aquatic') {
    attrMatches = database.filter(f => (f.plant_type || '').toLowerCase() === 'aquatic').sort((a, b) => (a.mothers_name || '').localeCompare(b.mothers_name || ''));
  } else if (sq === 'succulent') {
    attrMatches = database.filter(f => (f.plant_type || '').toLowerCase() === 'succulent').sort((a, b) => (a.mothers_name || '').localeCompare(b.mothers_name || ''));
  } else if (sq === 'epiphyte') {
    attrMatches = database.filter(f => (f.plant_type || '').toLowerCase() === 'epiphyte').sort((a, b) => (a.mothers_name || '').localeCompare(b.mothers_name || ''));
  } else if (sq.includes('grass')) {
    attrMatches = database.filter(f => {
      const pt = (f.plant_type || '').toLowerCase();
      return pt.includes('grass');
    }).sort((a, b) => (a.mothers_name || '').localeCompare(b.mothers_name || ''));
  } else {
    attrMatches = database.filter(f => {
      const fid = String(f.id || '').padStart(3, '0');
      const localMatch = (localFlowerData || []).find(lm => String(lm.id || '').padStart(3, '0') === fid);
      const rawFs = (f.flowering_season || (localMatch ? localMatch.flowering_season : '') || '');
      const rawBt = (f.bloom_time || (localMatch ? localMatch.bloom_time : '') || '');
      const name = ((f.mothers_name || '') + ' ' + (f.spiritual_name || '') + ' ' + (f.common_name || '') + ' ' + (f.name || '')).toLowerCase();
      return matchesFloweringSeason(rawFs, selectedQuality) ||
             matchesBloomTime(rawBt, selectedQuality) ||
             name.includes(sq);
    }).sort((a, b) => (a.mothers_name || '').localeCompare(b.mothers_name || ''));
  }

  if (flowerScope === 'common') {
    attrMatches = attrMatches.filter(f => {
      const fid = String(f.id);
      const fid3 = fid.padStart(3, '0');
      const fidClean = fid.replace(/^0+/, '');
      return commonFlowerIdsSet.has(fid) || commonFlowerIdsSet.has(fid3) || commonFlowerIdsSet.has(fidClean);
    });
  }

  return attrMatches;
}

export function filterMultiAttributes(database, filters = {}, flowerScope = 'all', commonFlowerIdsSet = null) {
  if (!database || !Array.isArray(database)) return [];

  let results = database;

  // Filter for Common Flowers scope (225 set)
  if (flowerScope === 'common' && commonFlowerIdsSet) {
    results = results.filter(f => {
      const fid = String(f.id || '');
      const fid3 = fid.padStart(3, '0');
      const fidClean = fid.replace(/^0+/, '');
      return commonFlowerIdsSet.has(fid) || commonFlowerIdsSet.has(fid3) || commonFlowerIdsSet.has(fidClean);
    });
  }

  const { plantType, color, fragrance, season, bloomTime } = filters;

  // 1. Plant Type Filter
  if (plantType) {
    const ptLower = plantType.toLowerCase();
    results = results.filter(f => {
      const pt = (f.plant_type || '').toLowerCase();
      if (ptLower === 'vine / climber' || ptLower.includes('vine') || ptLower.includes('climber')) {
        return pt === 'vine / climber' || pt.includes('vine') || pt.includes('climber');
      }
      if (ptLower.includes('grass')) return pt.includes('grass');
      return pt === ptLower;
    });
  }

  // 2. Color Filter (8 Perceptual Color Families with Multi-Tone Awareness)
  if (color) {
    results = results.filter(f => {
      const fid = String(f.id || '').padStart(3, '0');
      const localMatch = (localFlowerData || []).find(lm => String(lm.id || '').padStart(3, '0') === fid);
      const pColor = (f.primary_color || (localMatch ? localMatch.primary_color : '') || '').trim();
      return matchesColorFamily(pColor, color);
    });
  }

  // 3. Fragrance Filter
  if (fragrance) {
    const fragLower = fragrance.toLowerCase().trim();
    results = results.filter(f => {
      const fid = String(f.id || '').padStart(3, '0');
      const localMatch = (localFlowerData || []).find(lm => String(lm.id || '').padStart(3, '0') === fid);
      const frag = (f.fragrance || (localMatch ? localMatch.fragrance : '') || '').trim().toLowerCase();
      return frag === fragLower;
    });
  }

  // 4. Flowering Season Filter
  if (season) {
    results = results.filter(f => {
      const fid = String(f.id || '').padStart(3, '0');
      const localMatch = (localFlowerData || []).find(lm => String(lm.id || '').padStart(3, '0') === fid);
      const rawFs = (f.flowering_season || (localMatch ? localMatch.flowering_season : '') || '');
      return matchesFloweringSeason(rawFs, season);
    });
  }

  // 5. Bloom Time Filter
  if (bloomTime) {
    results = results.filter(f => {
      const fid = String(f.id || '').padStart(3, '0');
      const localMatch = (localFlowerData || []).find(lm => String(lm.id || '').padStart(3, '0') === fid);
      const rawBt = (f.bloom_time || (localMatch ? localMatch.bloom_time : '') || '');
      return matchesBloomTime(rawBt, bloomTime);
    });
  }

  return results.sort((a, b) => (a.mothers_name || '').localeCompare(b.mothers_name || ''));
}
