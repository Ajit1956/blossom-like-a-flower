export function filterPsychology(database, exploreView, selectedQuality) {
  if (!database || !selectedQuality) return [];

  const sq = selectedQuality.toLowerCase();

  if (exploreView === 'parts_of_being' || exploreView === 'human_being') {
    const filtered = database.filter(f => {
      const fullString = (f.mothers_name || f.spiritual_name || f.common_name || f.name || '').toLowerCase();
      const sig = (f.mothers_significance || '').toLowerCase();
      const words = fullString.split(/[^a-z0-9]+/).filter(Boolean);

      if (selectedQuality === 'Centers' || selectedQuality === 'Center' || selectedQuality === 'Chakras') {
        return fullString.includes('centre') || fullString.includes('center') || fullString.includes('chakra') ||
               sig.includes('centre') || sig.includes('center') || sig.includes('chakra');
      } else if (selectedQuality === 'Mental') {
        const hasMental = words.some(w => w === 'mental' || w === 'mentalised');
        const isSupramentalOnly = words.some(w => w.startsWith('supramental')) && !words.some(w => w === 'mental');
        return hasMental && !isSupramentalOnly;
      } else if (selectedQuality === 'Vital') {
        return words.some(w => w.startsWith('vital'));
      } else if (selectedQuality === 'Physical' || selectedQuality === 'Body') {
        return words.some(w => w.startsWith('physical')) || words.some(w => w.startsWith('body'));
      } else if (selectedQuality === 'The Psychic' || selectedQuality === 'Psychic') {
        return words.some(w => w.startsWith('psychic'));
      } else if (selectedQuality === 'Ego' || sq.includes('ego')) {
        return fullString.includes('ego') || sig.includes('ego');
      } else {
        return fullString.includes(sq);
      }
    });

    if (selectedQuality === 'The Psychic' || selectedQuality === 'Psychic') {
      return sortPrefixFirst(filtered, ['psychic', 'the psychic']);
    }
    if (selectedQuality === 'Mental') {
      return sortPrefixFirst(filtered, ['mental']);
    }
    if (selectedQuality === 'Vital') {
      return sortPrefixFirst(filtered, ['vital']);
    }
    if (selectedQuality === 'Physical' || selectedQuality === 'Body') {
      return sortPrefixFirst(filtered, ['physical']);
    }
    if (selectedQuality === 'Ego' || sq.includes('ego')) {
      return sortPrefixFirst(filtered, ['ego', 'abolition of the ego']);
    }

    return filtered.sort((a, b) => (a.mothers_name || '').localeCompare(b.mothers_name || ''));
  }

  return database.filter(f => {
    const fullString = (f.mothers_name || f.spiritual_name || f.common_name || f.name || '').toLowerCase();
    const sig = (f.mothers_significance || '').toLowerCase();
    if (sq === 'calm') return fullString.includes('calm') || fullString.includes('quiet');
    if (sq === 'gladness') return fullString.includes('glad');
    if (sq === 'creativity') return fullString.includes('creat');
    if (sq === 'concentration') return fullString.includes('concentration');
    if (sq === 'never tell a lie') return fullString.includes('never tell a lie') || fullString.includes('lie');
    if (sq === 'psychological perfection') return fullString.includes('psychological perfection') || fullString.includes('radiating psychology');
    if (sq === 'equality' || sq.includes('equality')) {
      if (String(f.id) === '625' || String(f.id) === '0625') return false;
      return fullString.includes('equality') || fullString.includes('equanimity') || fullString.includes('equanimous') || sig.includes('equanimity');
    }
    if (sq === 'goodness' || sq.includes('goodness')) {
      return fullString.includes('goodness') || fullString.includes('goodwill') || fullString.includes('good temper') || sig.includes('goodness') || sig.includes('goodwill');
    }
    if (sq === 'passion') {
      if (String(f.id) === '014' || String(f.id) === '14' || fullString.includes('compassion')) return false;
      return fullString.includes('passion');
    }
    if (sq === 'sensitivity') {
      const fid = String(f.id).padStart(3, '0');
      const fidClean = String(f.id).replace(/^0+/, '');
      return fid === '536' || fid === '537' || fidClean === '536' || fidClean === '537' || fullString === 'sensitivity';
    }
    return fullString.includes(sq);
  }).sort((a, b) => (a.mothers_name || '').localeCompare(b.mothers_name || ''));
}

function sortPrefixFirst(list, prefixes) {
  const pList = (Array.isArray(prefixes) ? prefixes : [prefixes]).map(p => String(p || '').trim().toLowerCase());
  const getName = (f) => {
    const raw = f.mothers_name || f.spiritual_name || f.name || (Array.isArray(f.common_names) ? f.common_names[0] : f.common_names) || (Array.isArray(f.common_name) ? f.common_name[0] : f.common_name) || '';
    return (typeof raw === 'string' ? raw : String(raw || '')).trim();
  };
  return [...list].sort((a, b) => {
    const nameA = getName(a);
    const nameB = getName(b);
    const lowA = nameA.toLowerCase();
    const lowB = nameB.toLowerCase();
    const aStarts = pList.some(p => lowA.startsWith(p));
    const bStarts = pList.some(p => lowB.startsWith(p));
    if (aStarts && !bStarts) return -1;
    if (!aStarts && bStarts) return 1;
    return nameA.localeCompare(nameB);
  });
}
