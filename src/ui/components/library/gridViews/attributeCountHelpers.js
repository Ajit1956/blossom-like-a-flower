import { matchesColorFamily, matchesFloweringSeason, matchesBloomTime } from '../filters/attributesFilter';

export function getList(database, localFlowerData) {
  return Array.isArray(database) && database.length > 0 ? database : (localFlowerData || []);
}

export function getColorCount(label, database, localFlowerData, flowerScope, commonSet) {
  const list = getList(database, localFlowerData);
  if (!Array.isArray(list)) return 0;
  const l = label.trim().toLowerCase();
  return list.filter(f => {
    const fid = String(f.id || '').padStart(3, '0');
    if (flowerScope === 'common' && commonSet && !commonSet.has(fid)) return false;
    const localMatch = (localFlowerData || []).find(lm => String(lm.id || '').padStart(3, '0') === fid);
    const pColor = (f.primary_color || (localMatch ? localMatch.primary_color : '')).trim();
    return matchesColorFamily(pColor, l);
  }).length;
}

export function getFragranceCount(label, database, localFlowerData, flowerScope, commonSet) {
  const list = getList(database, localFlowerData);
  if (!Array.isArray(list)) return 0;
  const l = label.trim().toLowerCase();
  return list.filter(f => {
    const fid = String(f.id || '').padStart(3, '0');
    if (flowerScope === 'common' && commonSet && !commonSet.has(fid)) return false;
    const localMatch = (localFlowerData || []).find(lm => String(lm.id || '').padStart(3, '0') === fid);
    const fragrance = (f.fragrance || (localMatch ? localMatch.fragrance : '') || '').trim().toLowerCase();
    return fragrance === l;
  }).length;
}

export function getSeasonCount(label, database, localFlowerData, flowerScope, commonSet) {
  const list = getList(database, localFlowerData);
  if (!Array.isArray(list)) return 0;
  return list.filter(f => {
    const fid = String(f.id || '').padStart(3, '0');
    if (flowerScope === 'common' && commonSet && !commonSet.has(fid)) return false;
    const localMatch = (localFlowerData || []).find(lm => String(lm.id || '').padStart(3, '0') === fid);
    const rawSeason = (f.flowering_season || (localMatch ? localMatch.flowering_season : '') || '');
    return matchesFloweringSeason(rawSeason, label);
  }).length;
}

export function getBloomTimeCount(label, database, localFlowerData, flowerScope, commonSet) {
  const list = getList(database, localFlowerData);
  if (!Array.isArray(list)) return 0;
  return list.filter(f => {
    const fid = String(f.id || '').padStart(3, '0');
    if (flowerScope === 'common' && commonSet && !commonSet.has(fid)) return false;
    const localMatch = (localFlowerData || []).find(lm => String(lm.id || '').padStart(3, '0') === fid);
    const rawBt = (f.bloom_time || (localMatch ? localMatch.bloom_time : '') || '');
    return matchesBloomTime(rawBt, label);
  }).length;
}
