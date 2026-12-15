export function filterHemispherePlanes(database, selectedQuality) {
  if (!database || !selectedQuality) return [];
  const sq = (selectedQuality || '').toLowerCase().trim();

  return database.filter(f => {
    const full = (f.mothers_name || f.spiritual_name || f.common_name || f.name || '').toLowerCase();
    const fid = String(f.id).padStart(3, '0');
    const fidClean = String(f.id).replace(/^0+/, '');

    if (sq === 'sachidananda') {
      return full.includes('sachidananda') || full.includes('sachchidananda') || fid === '003' || fidClean === '3';
    }

    if (sq === 'existence') {
      if (fid === '600' || fidClean === '600') return false;
      return full.includes('existence');
    }

    if (sq === 'ananda') {
      if (fid === '003' || fidClean === '3') return false;
      return full.includes('ananda');
    }

    return full.includes(sq);
  }).sort((a, b) => {
    const nameA = (a.mothers_name || a.spiritual_name || a.name || '').trim();
    const nameB = (b.mothers_name || b.spiritual_name || b.name || '').trim();

    if (sq === 'supramental' || sq === 'spiritual') {
      const startsWithA = nameA.toLowerCase().startsWith(sq);
      const startsWithB = nameB.toLowerCase().startsWith(sq);
      if (startsWithA && !startsWithB) return -1;
      if (!startsWithA && startsWithB) return 1;
    }

    return nameA.localeCompare(nameB);
  });
}
