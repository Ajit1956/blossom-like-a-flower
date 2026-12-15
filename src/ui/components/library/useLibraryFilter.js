import { useMemo } from 'react';
import flowerGroups from '../../../data/models/flower_groups.json';
import englishCommonNamesIndex from '../../../../assets/data/english_common_names_index.json';
import localFlowerData from '../../../../assets/data/flower_data.json';
import indianCommonNames225 from '../../../../assets/data/indian_common_names_225.json';

import { filterNature } from './filters/natureFilter.js';
import { filterNewCreation } from './filters/newCreationFilter.js';
import { filterThemes } from './filters/themesFilter.js';
import { filterPsychology } from './filters/psychologyFilter.js';
import { filterYoga } from './filters/yogaFilter.js';
import { filterAttributes } from './filters/attributesFilter.js';
import { filterCommonAndGenus } from './filters/commonNamesFilter.js';
import { filterHemispherePlanes } from './filters/hemisphereFilter.js';
import { buildEnglishCommonNamesList } from './filters/englishCommonNamesService.js';
import { buildRegionalCommonNamesList } from './filters/regionalCommonNamesService.js';

const commonFlowerGroups = [];

// Static 225 rank & item maps at module scope
const RANK_MAP_225 = new Map();
const ITEM_MAP_225 = new Map();

if (Array.isArray(indianCommonNames225)) {
  indianCommonNames225.forEach((item, idx) => {
    const fid = String(item?.flower_id || item?.id || '').trim();
    const fid3 = fid.padStart(3, '0');
    const fidClean = fid.replace(/^0+/, '');
    const rank = idx + 1;
    if (fid) {
      if (!RANK_MAP_225.has(fid)) RANK_MAP_225.set(fid, rank);
      if (!RANK_MAP_225.has(fid3)) RANK_MAP_225.set(fid3, rank);
      if (!RANK_MAP_225.has(fidClean)) RANK_MAP_225.set(fidClean, rank);

      if (!ITEM_MAP_225.has(fid)) ITEM_MAP_225.set(fid, item);
      if (!ITEM_MAP_225.has(fid3)) ITEM_MAP_225.set(fid3, item);
      if (!ITEM_MAP_225.has(fidClean)) ITEM_MAP_225.set(fidClean, item);
    }
  });
}

function levenshteinDist(s1, s2) {
  if (s1 === s2) return 0;
  if (!s1.length) return s2.length;
  if (!s2.length) return s1.length;
  const row = Array.from({ length: s2.length + 1 }, (_, i) => i);
  for (let i = 1; i <= s1.length; i++) {
    let prev = i;
    for (let j = 1; j <= s2.length; j++) {
      let val = s1[i - 1] === s2[j - 1] ? row[j - 1] : Math.min(row[j - 1] + 1, prev + 1, row[j] + 1);
      row[j - 1] = prev;
      prev = val;
    }
    row[s2.length] = prev;
  }
  return row[s2.length];
}

export function matchesFlexibleSearch(target, query) {
  if (!query || !query.trim()) return true;
  if (!target) return false;

  const rawTarget = target.toLowerCase();
  const rawQuery = query.toLowerCase().replace(/^['"`’“”\s]+|['"`’“”\s]+$/g, '').trim();

  // 1. Direct substring match
  if (rawTarget.includes(rawQuery)) return true;

  // 2. Normalized: replace hyphens, underscores, slashes, punctuation, smart quotes with spaces
  const normTarget = rawTarget.replace(/[-_.,;:'"`’“”()[\]/\\#&!]/g, ' ').replace(/\s+/g, ' ').trim();
  const normQuery = rawQuery.replace(/[-_.,;:'"`’“”()[\]/\\#&!]/g, ' ').replace(/\s+/g, ' ').trim();
  if (normTarget.includes(normQuery)) return true;

  // 3. Collapsed: strip all spaces and punctuation (e.g. youthandoldage matches youth-and-old-age)
  const collTarget = rawTarget.replace(/[^a-z0-9]/g, '');
  const collQuery = rawQuery.replace(/[^a-z0-9]/g, '');
  if (collQuery && collTarget.includes(collQuery)) return true;

  // 4. Token-based: all keywords in query must match with typo-tolerance (e.g. "goldern" matches "golden")
  const queryTokens = normQuery.split(/\s+/).filter(Boolean);
  const targetTokens = normTarget.split(/\s+/).filter(Boolean);

  if (queryTokens.length > 0) {
    const allTokensMatch = queryTokens.every(qTok => {
      if (normTarget.includes(qTok) || collTarget.includes(qTok)) return true;

      const maxDist = qTok.length > 5 ? 2 : qTok.length > 3 ? 1 : 0;
      if (maxDist > 0) {
        return targetTokens.some(tTok => tTok.startsWith(qTok) || levenshteinDist(qTok, tTok) <= maxDist);
      }
      return false;
    });

    if (allTokensMatch) return true;
  }

  return false;
}

export default function useLibraryFilter({
  database,
  exploreView,
  selectedQuality,
  selectedGenusCategory,
  selectedCommonName,
  commonNameFilter,
  flowerScope = 'all'
}) {
  const allFlowerLetters = useMemo(() => {
    if (!database) return [];
    const letters = new Set();
    database.forEach(f => {
      const name = f.mothers_name;
      if (name) {
        const firstChar = name.trim().charAt(0).toUpperCase();
        if (/[A-Z]/.test(firstChar)) letters.add(firstChar);
      }
    });
    return Array.from(letters).sort();
  }, [database]);

  const commonFlowerIdsSet = useMemo(() => {
    const set = new Set();
    if (Array.isArray(indianCommonNames225)) {
      indianCommonNames225.forEach(item => {
        if (item.flower_id) {
          const fid = String(item?.flower_id || '').trim();
          const fid3 = fid.padStart(3, '0');
          const fidClean = fid.replace(/^0+/, '');
          set.add(fid);
          set.add(fid3);
          set.add(fidClean);
        }
      });
    }
    return set;
  }, []);

  const sortedGenusGroupsAll = useMemo(() => {
    return (Array.isArray(flowerGroups) ? [...flowerGroups] : [])
      .map(g => ({
        genus: g.genus,
        name: g.genus,
        count: g.total_flowers || (g.flower_ids ? g.flower_ids.length : 0),
        flower_ids: g.flower_ids
      }))
      .filter(g => g.count > 0)
      .sort((a, b) => b.count - a.count || a.genus.localeCompare(b.genus));
  }, []);

  const sortedGenusGroupsCommon = useMemo(() => {
    return [...commonFlowerGroups]
      .map(g => ({
        genus: g.genus,
        name: g.genus,
        count: g.total_flowers || (g.flower_ids ? g.flower_ids.length : 0),
        flower_ids: g.flower_ids
      }))
      .filter(g => g.count > 0)
      .sort((a, b) => b.count - a.count || a.genus.localeCompare(b.genus));
  }, []);

  const sortedGenusGroups = selectedGenusCategory === 'common' ? sortedGenusGroupsCommon : sortedGenusGroupsAll;

  const targetDb = useMemo(() => {
    if (!database) return [];
    if (flowerScope === 'common') {
      return database.filter(f => {
        const fid = String(f.id);
        const fid3 = fid.padStart(3, '0');
        const fidClean = fid.replace(/^0+/, '');
        return commonFlowerIdsSet.has(fid) || commonFlowerIdsSet.has(fid3) || commonFlowerIdsSet.has(fidClean);
      });
    }
    return database;
  }, [database, flowerScope, commonFlowerIdsSet]);

  const englishCommonNamesList = useMemo(
    () => buildEnglishCommonNamesList(targetDb, flowerScope, RANK_MAP_225, ITEM_MAP_225, englishCommonNamesIndex),
    [targetDb, flowerScope]
  );

  const regionalCommonNamesList = useMemo(
    () => buildRegionalCommonNamesList(targetDb, selectedQuality, RANK_MAP_225, ITEM_MAP_225),
    [targetDb, selectedQuality]
  );

  const activeCommonNamesList = useMemo(() => {
    if (selectedQuality === 'English' || (flowerScope === 'all' && (!selectedQuality || selectedQuality === 'English'))) {
      return englishCommonNamesList;
    }
    return regionalCommonNamesList;
  }, [selectedQuality, flowerScope, englishCommonNamesList, regionalCommonNamesList]);

  const displayedCommonNames = useMemo(() => {
    if (!commonNameFilter.trim()) return activeCommonNamesList;
    return activeCommonNamesList.filter(item => {
      const nameMatch = matchesFlexibleSearch(item.name, commonNameFilter);
      const translitMatch = item.transliteration && matchesFlexibleSearch(item.transliteration, commonNameFilter);
      return nameMatch || translitMatch;
    });
  }, [activeCommonNamesList, commonNameFilter]);

  const qualityFilteredResults = useMemo(() => {
    if (!database) return [];

    if (exploreView === 'nature') {
      return filterNature(database, selectedQuality);
    }
    if (exploreView === 'new_creation' || exploreView === 'new_world' || exploreView === 'auroville') {
      return filterNewCreation(database, selectedQuality || exploreView);
    }
    if (['divine_being', 'joy', 'beauty', 'love', 'riches', 'wealth', 'aesthetics', 'art_and_aesthetics'].includes(exploreView)) {
      return filterThemes(database, exploreView);
    }
    if (['parts_of_being', 'human_being', 'human_psychology', 'psychology', 'positive_attributes', 'twelve_qualities'].includes(exploreView)) {
      return filterPsychology(database, exploreView, selectedQuality);
    }
    if (['relation_to_divine', 'union_with_divine', 'yoga'].includes(exploreView)) {
      return filterYoga(database, exploreView, selectedQuality);
    }
    if (exploreView === 'higher_hemisphere' || exploreView === 'lower_hemisphere') {
      return filterHemispherePlanes(database, selectedQuality);
    }
    if (exploreView === 'attributes') {
      return filterAttributes(database, selectedQuality, flowerScope, commonFlowerIdsSet);
    }

    return filterCommonAndGenus(
      database, exploreView, selectedQuality, selectedGenusCategory, selectedCommonName,
      flowerScope, commonFlowerIdsSet, englishCommonNamesList, regionalCommonNamesList, englishCommonNamesIndex
    );
  }, [
    database, exploreView, selectedQuality, selectedGenusCategory, selectedCommonName,
    flowerScope, commonFlowerIdsSet, englishCommonNamesList, regionalCommonNamesList
  ]);

  return {
    allFlowerLetters,
    sortedGenusGroups,
    englishCommonNamesList,
    regionalCommonNamesList,
    activeCommonNamesList,
    displayedCommonNames,
    qualityFilteredResults
  };
}
