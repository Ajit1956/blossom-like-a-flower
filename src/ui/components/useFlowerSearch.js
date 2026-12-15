import { useState, useEffect, useCallback } from 'react';
import { Keyboard } from 'react-native';
import { filterFlowers, filterFlowersById } from '../../logic/searchEngine.js';
import {
  sortFlowersAlphabetically,
  executeFlowerSearch,
  fetchFamiliarityFlowers
} from './flowerSearchDispatcher.js';

export default function useFlowerSearch(database) {
  const [idQuery, setIdQuery] = useState('');
  const [commonQuery, setCommonQuery] = useState('');
  const [mothersQuery, setMothersQuery] = useState('');
  const [localQuery, setLocalQuery] = useState('');
  const [colorQuery, setColorQuery] = useState('');
  const [showColorDropdown, setShowColorDropdown] = useState(false);

  const [isApiSearching, setIsApiSearching] = useState(false);
  const [apiSearchError, setApiSearchError] = useState(false);
  const [apiResults, setApiResults] = useState([]);

  const [activeMode, setActiveMode] = useState('searchBy'); // 'searchBy' or 'viewAll'
  const [results, setResults] = useState([]);

  const [showFamiliarityDropdown, setShowFamiliarityDropdown] = useState(false);
  const [selectedFamiliarity, setSelectedFamiliarity] = useState(null);
  const [familiarityResults, setFamiliarityResults] = useState([]);

  const handleSearch = useCallback(async () => {
    Keyboard.dismiss();
    setIsApiSearching(true);
    setApiSearchError(false);

    const { results: searchMatches, error } = await executeFlowerSearch({
      idQuery,
      commonQuery,
      mothersQuery,
      localQuery,
      colorQuery,
      database
    });

    setApiResults(searchMatches);
    setApiSearchError(error);
    setIsApiSearching(false);
  }, [idQuery, commonQuery, mothersQuery, localQuery, colorQuery, database]);

  useEffect(() => {
    let isCancelled = false;
    const loadFamiliarity = async () => {
      if (selectedFamiliarity === null) {
        setFamiliarityResults([]);
        return;
      }
      setIsApiSearching(true);
      const data = await fetchFamiliarityFlowers({ selectedFamiliarity, database });
      if (!isCancelled) {
        setFamiliarityResults(data);
        setIsApiSearching(false);
      }
    };

    if (activeMode === 'viewAll') {
      loadFamiliarity();
    }
    return () => { isCancelled = true; };
  }, [selectedFamiliarity, activeMode, database]);

  useEffect(() => {
    if (activeMode === 'viewAll') {
      setResults(familiarityResults);
    } else {
      if (idQuery.trim() && database) {
        setResults(filterFlowersById(idQuery, database));
      } else if (mothersQuery.trim() && database) {
        setResults(filterFlowers(mothersQuery, 'mothers', database));
      } else if (commonQuery.trim() && database) {
        setResults(filterFlowers(commonQuery, 'common', database));
      } else {
        setResults(apiResults);
      }
    }
  }, [activeMode, familiarityResults, apiResults, idQuery, mothersQuery, commonQuery, database]);

  const handleIdChange = (text) => {
    setIdQuery(text);
    if (text) { setCommonQuery(''); setMothersQuery(''); setLocalQuery(''); setColorQuery(''); setShowColorDropdown(false); }
    else { setApiResults([]); }
  };

  const handleCommonChange = (text) => {
    setCommonQuery(text);
    if (text) { setIdQuery(''); setMothersQuery(''); setLocalQuery(''); setColorQuery(''); setShowColorDropdown(false); }
    else { setApiResults([]); }
  };

  const handleMothersChange = (text) => {
    setMothersQuery(text);
    if (text) { setIdQuery(''); setCommonQuery(''); setLocalQuery(''); setColorQuery(''); setShowColorDropdown(false); }
    else { setApiResults([]); }
  };

  const handleLocalChange = (text) => {
    setLocalQuery(text);
    if (text) { setIdQuery(''); setCommonQuery(''); setMothersQuery(''); setColorQuery(''); setShowColorDropdown(false); }
    else { setApiResults([]); }
  };

  const handleColorChange = (text) => {
    setColorQuery(text);
    if (text) { setIdQuery(''); setCommonQuery(''); setMothersQuery(''); setLocalQuery(''); }
    else { setApiResults([]); }
  };

  return {
    idQuery, setIdQuery,
    commonQuery, setCommonQuery,
    mothersQuery, setMothersQuery,
    localQuery, setLocalQuery,
    colorQuery, setColorQuery,
    showColorDropdown, setShowColorDropdown,
    isApiSearching, apiSearchError,
    activeMode, setActiveMode,
    results, setApiResults,
    showFamiliarityDropdown, setShowFamiliarityDropdown,
    selectedFamiliarity, setSelectedFamiliarity,
    handleIdChange,
    handleCommonChange,
    handleMothersChange,
    handleLocalChange,
    handleColorChange,
    handleSearch
  };
}
