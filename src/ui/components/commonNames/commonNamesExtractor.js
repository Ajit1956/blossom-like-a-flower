import localFlowerData from '../../../../assets/data/flower_data.json';

export const LANGUAGES = [
  { key: 'English', label: 'English', icon: '🌐' },
  { key: 'French', label: 'French', icon: '🇫🇷' },
  { key: 'Bengali', label: 'Bengali', icon: '🇮🇳' },
  { key: 'Gujarati', label: 'Gujarati', icon: '🇮🇳' },
  { key: 'Hindi', label: 'Hindi', icon: '🇮🇳' },
  { key: 'Kannada', label: 'Kannada', icon: '🇮🇳' },
  { key: 'Malayalam', label: 'Malayalam', icon: '🇮🇳' },
  { key: 'Marathi', label: 'Marathi', icon: '🇮🇳' },
  { key: 'Odia', label: 'Odia', icon: '🇮🇳' },
  { key: 'Tamil', label: 'Tamil', icon: '🇮🇳' },
  { key: 'Telugu', label: 'Telugu', icon: '🇮🇳' }
];

export function extractEnglishCommonNames(flower, targetFlower, localMatch, englishIndexAll, cleanFid) {
  const motherName = (targetFlower?.mothers_name || flower?.mothers_name || flower?.mothersName || '').toLowerCase().trim();
  const botanicalName = (targetFlower?.botanical_name || flower?.botanical_name || flower?.botanicalName || '').toLowerCase().trim();
  const namesSet = new Set();

  const addRaw = (raw) => {
    if (!raw) return;
    if (Array.isArray(raw)) {
      raw.forEach(n => {
        if (n && typeof n === 'string') {
          const cleaned = n.trim();
          if (cleaned && cleaned.toLowerCase() !== motherName && cleaned.toLowerCase() !== botanicalName) {
            namesSet.add(cleaned);
          }
        }
      });
    } else if (typeof raw === 'string') {
      const parts = raw.split(/;\s*|,\s*/);
      parts.forEach(p => {
        const cleaned = p.trim();
        if (cleaned && cleaned.toLowerCase() !== motherName && cleaned.toLowerCase() !== botanicalName) {
          namesSet.add(cleaned);
        }
      });
    }
  };

  addRaw(flower?.common_names);
  addRaw(flower?.common_name);
  addRaw(flower?.commonNames);
  if (targetFlower) addRaw(targetFlower.common_names);
  if (localMatch) addRaw(localMatch.common_names);

  // Check English common names index (supports name_to_flower_ids and name_index)
  const idMap = englishIndexAll?.name_to_flower_ids || englishIndexAll?.name_index;
  if (idMap && cleanFid) {
    Object.keys(idMap).forEach(cName => {
      const list = idMap[cName];
      if (Array.isArray(list) && list.some(item => {
        const idStr = typeof item === 'object' ? String(item.id || '') : String(item || '');
        return idStr.replace(/^0+/, '') === cleanFid;
      })) {
        const cleaned = cName.trim();
        if (cleaned && cleaned.toLowerCase() !== motherName && cleaned.toLowerCase() !== botanicalName) {
          namesSet.add(cleaned);
        }
      }
    });
  }

  // Fallback: If still empty, inherit common name from same botanical species in dataset
  if (namesSet.size === 0 && botanicalName) {
    const speciesMatch = (localFlowerData || []).find(f => {
      const b = (f.botanical_name || '').toLowerCase().trim();
      const rawCn = Array.isArray(f.common_names) ? f.common_names.join(' ') : String(f.common_names || '');
      const cn = rawCn.trim();
      return b && b === botanicalName && cn.length > 0;
    });
    if (speciesMatch) {
      addRaw(speciesMatch.common_names);
    }
  }

  return Array.from(namesSet);
}

export function hasValidRegionalNames(targetFlower, cleanFid, indianCommonNames225) {
  if (targetFlower?.regional_names && typeof targetFlower.regional_names === 'object' && Object.keys(targetFlower.regional_names).length > 0) {
    const keys = Object.keys(targetFlower.regional_names);
    for (const k of keys) {
      const val = targetFlower.regional_names[k];
      if (typeof val === 'string' && val.trim()) return true;
      if (typeof val === 'object' && val) {
        if ((val.primary && val.primary.trim()) || (val.transliteration && val.transliteration.trim()) || (val.name && val.name.trim())) {
          return true;
        }
      }
    }
  }
  if (cleanFid && Array.isArray(indianCommonNames225)) {
    const match = indianCommonNames225.find(r => String(r.flower_id || r.id || '').replace(/^0+/, '') === cleanFid);
    if (match) {
      const langs = ['hindi', 'tamil', 'bengali', 'telugu', 'marathi', 'gujarati', 'kannada', 'malayalam', 'sanskrit', 'french'];
      if (langs.some(l => match[l] && typeof match[l] === 'string' && match[l].trim())) {
        return true;
      }
    }
  }
  return false;
}

export function getRegionalRecord(targetFlower, cleanFid, indianCommonNames225) {
  if (targetFlower?.regional_names && typeof targetFlower.regional_names === 'object' && Object.keys(targetFlower.regional_names).length > 0) {
    return targetFlower;
  }
  if (cleanFid && Array.isArray(indianCommonNames225)) {
    const match = indianCommonNames225.find(r => String(r.flower_id || r.id || '').replace(/^0+/, '') === cleanFid);
    if (match) return match;
  }
  return null;
}

export function getCommonNamesStatus(flower, targetFlower, localMatch, englishIndexAll, cleanFid, indianCommonNames225) {
  const hasRegional = hasValidRegionalNames(targetFlower, cleanFid, indianCommonNames225);
  const englishList = extractEnglishCommonNames(flower, targetFlower, localMatch, englishIndexAll, cleanFid);
  const hasEnglish = Boolean(englishList && englishList.length > 0);

  if (hasRegional) {
    return { category: 'REGIONAL', hasRegional: true, hasEnglish, englishList };
  }
  if (hasEnglish) {
    return { category: 'ENGLISH_ONLY', hasRegional: false, hasEnglish: true, englishList };
  }
  return { category: 'NONE', hasRegional: false, hasEnglish: false, englishList: [] };
}

