import { filterFlowers, filterFlowersById } from '../../logic/searchEngine.js';

export const sortFlowersAlphabetically = (flowers) => {
  if (!Array.isArray(flowers)) return [];
  return [...flowers].sort((a, b) => {
    const nameA = (a.mothers_name || a.spiritual_name || a.common_name || '').toLowerCase();
    const nameB = (b.mothers_name || b.spiritual_name || b.common_name || '').toLowerCase();
    return nameA.localeCompare(nameB);
  });
};

export async function executeFlowerSearch({
  idQuery = '',
  commonQuery = '',
  mothersQuery = '',
  localQuery = '',
  colorQuery = '',
  database = null
}) {
  const activeText = idQuery.trim() || commonQuery.trim() || mothersQuery.trim() || localQuery.trim();
  if (!colorQuery.trim() && !activeText) {
    return { results: [], error: false };
  }

  try {
    if (idQuery.trim()) {
      const localMatches = database ? filterFlowersById(idQuery, database) : [];
      return { results: localMatches, error: false };
    }

    if (colorQuery.trim()) {
      const q = colorQuery.trim().toLowerCase();
      const localMatches = (database || []).filter(f => {
        const col = (f.primary_color || '').toLowerCase();
        const cols = Array.isArray(f.colors) ? f.colors.join(' ').toLowerCase() : '';
        return col.includes(q) || cols.includes(q);
      });
      return { results: sortFlowersAlphabetically(localMatches), error: false };
    }

    if (activeText) {
      let mode = 'mothers';
      if (commonQuery.trim()) mode = 'common';
      else if (mothersQuery.trim()) mode = 'mothers';
      else if (localQuery.trim()) mode = 'local';

      const localMatches = database ? filterFlowers(activeText, mode, database) : [];
      return { results: sortFlowersAlphabetically(localMatches), error: false };
    }

    return { results: [], error: false };
  } catch (err) {
    console.warn('Local search error:', err.message);
    return { results: [], error: true };
  }
}

export async function fetchFamiliarityFlowers({
  selectedFamiliarity,
  database = null
}) {
  if (selectedFamiliarity === null || !database || !Array.isArray(database)) return [];
  if (selectedFamiliarity === 0) {
    return sortFlowersAlphabetically(database);
  }
  const filtered = database.filter((flower) => {
    return Number(flower.familiarity) === Number(selectedFamiliarity);
  });
  return sortFlowersAlphabetically(filtered);
}
