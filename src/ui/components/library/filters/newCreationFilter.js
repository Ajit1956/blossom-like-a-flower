const STAGE_1 = ['046', '035', '036', '044', '023'];
const STAGE_2 = ['047', '048', '049'];
const STAGE_3 = ['050', '051', '054', '055', '053'];
const STAGE_4 = ['564', '580', '501', '505', '508', '510'];

const STAGE_1_TITLE = 'DESCENT OF LIGHT & PROMISE';
const STAGE_2_TITLE = 'THE NEW CREATION';
const STAGE_3_TITLE = 'THE FUTURE & SUPERHUMANITY';
const STAGE_4_TITLE = 'IMMORTALITY & DIVINE MANIFESTATION';
const AUROVILLE_TITLE = 'Auroville';

export function filterNewCreation(database, selectedQuality) {
  if (!database) return [];

  const sq = (selectedQuality || '').toLowerCase();

  if (sq.includes('descent') || sq.includes('promise') || sq.includes('stage 1')) {
    return filterStage(database, STAGE_1, STAGE_1_TITLE);
  }
  if (sq.includes('the new creation') || (sq.includes('new creation') && !sq.includes('auroville')) || sq.includes('stage 2')) {
    return filterStage(database, STAGE_2, STAGE_2_TITLE);
  }
  if (sq.includes('future') || sq.includes('superhumanity') || sq.includes('stage 3')) {
    return filterStage(database, STAGE_3, STAGE_3_TITLE);
  }
  if (sq.includes('immortality') || sq.includes('stage 4')) {
    return filterStage(database, STAGE_4, STAGE_4_TITLE);
  }
  if (sq.includes('auroville')) {
    return filterAuroville(database, AUROVILLE_TITLE, null);
  }

  // Full New Creation progressive list: STAGE_1, STAGE_2, STAGE_3, STAGE_4, AUROVILLE
  const s1List = filterStage(database, STAGE_1, STAGE_1_TITLE);
  const s2List = filterStage(database, STAGE_2, STAGE_2_TITLE);
  const s3List = filterStage(database, STAGE_3, STAGE_3_TITLE);
  const s4List = filterStage(database, STAGE_4, STAGE_4_TITLE);

  const existingIds = new Set([
    ...s1List,
    ...s2List,
    ...s3List,
    ...s4List
  ].map(f => String(f.id).padStart(3, '0')));

  const aurovilleList = filterAuroville(database, AUROVILLE_TITLE, existingIds);

  return [...s1List, ...s2List, ...s3List, ...s4List, ...aurovilleList];
}

function filterStage(database, targetIds, stageTitle) {
  return database.filter(f => {
    const fid = String(f.id).padStart(3, '0');
    const fidClean = String(f.id).replace(/^0+/, '');
    return targetIds.includes(fid) || targetIds.includes(fidClean);
  }).sort((a, b) => {
    const fidA = String(a.id).padStart(3, '0');
    const fidB = String(b.id).padStart(3, '0');
    const idxA = targetIds.indexOf(fidA) !== -1 ? targetIds.indexOf(fidA) : targetIds.indexOf(String(a.id).replace(/^0+/, ''));
    const idxB = targetIds.indexOf(fidB) !== -1 ? targetIds.indexOf(fidB) : targetIds.indexOf(String(b.id).replace(/^0+/, ''));
    return idxA - idxB;
  }).map((f, idx) => ({
    ...f,
    section_title: idx === 0 ? stageTitle : null
  }));
}

function filterAuroville(database, stageTitle, excludeIdsSet) {
  const matches = database.filter(f => {
    const fid = String(f.id).padStart(3, '0');
    if (excludeIdsSet && excludeIdsSet.has(fid)) return false;
    const full = [
      f.mothers_name,
      f.spiritual_name,
      f.significance,
      f.mothers_significance,
      f.common_names,
      f.quotes
    ].join(' ').toLowerCase();
    return full.includes('auroville');
  }).sort((a, b) => (a.mothers_name || '').localeCompare(b.mothers_name || ''));

  return matches.map((f, idx) => ({
    ...f,
    section_title: idx === 0 ? stageTitle : null
  }));
}
