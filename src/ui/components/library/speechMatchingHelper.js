import localFlowerData from '../../../../assets/data/flower_data.json';
import englishCommonNamesData from '../../../../assets/data/english_common_names_500.json';
import indian225Data from '../../../../assets/data/indian_common_names_225.json';

const PLOSIVES = new Set(['d', 't', 'g', 'k', 'b', 'p']);
const SIBILANTS = new Set(['s', 'z', 'j', 'x', 'c']);
const VOWELS = new Set(['a', 'e', 'i', 'o', 'u', 'y']);

/**
 * Standard Levenshtein edit distance.
 */
export function levenshteinDistance(a, b) {
  if (!a || !b) return Math.max((a || '').length, (b || '').length);
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) d[i][0] = i;
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
    }
  }
  return d[m][n];
}

/**
 * Normalized string similarity score between 0.0 (completely distinct) and 1.0 (identical).
 */
export function stringSimilarity(s1, s2) {
  if (!s1 || !s2) return 0.0;
  const a = s1.toLowerCase().trim();
  const b = s2.toLowerCase().trim();
  if (a === b) return 1.0;
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1.0;
  return 1 - (levenshteinDistance(a, b) / maxLen);
}

/**
 * Simplified phonetic representation of words for speech matching.
 * Normalizes acoustic equivalents (ph->f, th->t, ch->k, z/j, doubled letters, vowels).
 */
export function phoneticKey(str) {
  if (!str) return '';
  let s = str.toLowerCase().trim().replace(/[^a-z]/g, '');
  if (!s) return '';
  s = s.replace(/ph/g, 'f');
  s = s.replace(/th/g, 't');
  s = s.replace(/ch/g, 'k');
  s = s.replace(/c([eiy])/g, 's$1');
  s = s.replace(/c/g, 'k');
  s = s.replace(/q/g, 'k');
  s = s.replace(/x/g, 'ks');
  s = s.replace(/j/g, 'z'); // Indian English / phone transcription Z-J merger
  s = s.replace(/w/g, 'v');
  s = s.replace(/y$/g, 'i'); // Only trailing y like lily -> lili; keep consonant y in hoya
  s = s.replace(/(.)\1+/g, '$1'); // Collapse duplicate adjacent letters
  if (s.length > 1) {
    const first = s[0];
    const rest = s.slice(1).replace(/[aeiou]/g, '*');
    s = first + rest.replace(/\*+/g, '*');
  }
  return s;
}

/**
 * Letter name dictionary for spelled-out dictation (e.g. "see" -> "c", "are" -> "r").
 */
export const LETTER_NAMES = {
  'ay': 'a',
  'bee': 'b', 'be': 'b',
  'see': 'c', 'sea': 'c',
  'dee': 'd',
  'ee': 'e',
  'eff': 'f',
  'gee': 'g',
  'aitch': 'h',
  'eye': 'i',
  'jay': 'j',
  'kay': 'k',
  'ell': 'l', 'el': 'l',
  'em': 'm',
  'en': 'n',
  'oh': 'o',
  'pea': 'p', 'pee': 'p',
  'cue': 'q', 'queue': 'q',
  'are': 'r', 'our': 'r',
  'ess': 's',
  'tee': 't', 'tea': 't',
  'you': 'u',
  'vee': 'v',
  'double-u': 'w',
  'ex': 'x',
  'why': 'y',
  'zee': 'z', 'zed': 'z'
};

/**
 * Direct speech recognizer confusion dictionary.
 * Maps frequent microphone transcription errors, accents, and British/American variations to canonical terms.
 */
export const PHONETIC_SPEECH_CONFUSIONS = {
  // Realisation / Realization confusions
  'realization': 'Realisation',
  'realize': 'Realisation',
  'realise': 'Realisation',
  'realised': 'Realisation',
  'realized': 'Realisation',
  'relisation': 'Realisation',
  'relization': 'Realisation',
  'reallisation': 'Realisation',
  'realisation': 'Realisation',
  'real': 'Realisation',

  // Mother's spiritual keywords & common speech errors
  'divne': 'Divine',
  'devine': 'Divine',
  'divin': 'Divine',
  'devin': 'Divine',
  'the divine': 'Divine',
  'peece': 'Peace',
  'pece': 'Peace',
  'asperation': 'Aspiration',
  'aspirasion': 'Aspiration',
  'surender': 'Surrender',
  'serender': 'Surrender',
  'supermental': 'Supramental',
  'suprametal': 'Supramental',
  'supramendal': 'Supramental',
  'transformation': 'Transformation',
  'transformaton': 'Transformation',
  'transformasion': 'Transformation',
  'supramental transformation': 'Supramental transformation',
  'psychic transformation': 'Psychic transformation',
  'physical transformation': 'Physical transformation',
  'consciousness': 'Consciousness',
  'consiousness': 'Consciousness',
  'conciousness': 'Consciousness',
  'divine consciousness': 'Divine consciousness',
  'supramental consciousness': 'Supramental consciousness',
  'grase': 'Grace',
  'grece': 'Grace',
  'anand': 'Ananda',
  'anandha': 'Ananda',
  'harmonization': 'Harmonisation',
  'harmonize': 'Harmonise',
  'harmonise': 'Harmonise',
  'organization': 'Organisation',
  'organise': 'Organise',
  'organize': 'Organise',
  'center': 'Centre',
  'centres': 'Centres',
  'centers': 'Centres',
  'color': 'Color',
  'equality': 'Equality',
  'helth': 'Health',
  'rememberance': 'Remembrance',
  'perseverence': 'Perseverance',
  'receptivety': 'Receptivity',
  'devosion': 'Devotion',
  'aurobindo': 'Sri Aurobindo',
  'shri aurobindo': 'Sri Aurobindo',

  // Clerodendrum confusions
  'claro': 'Clerodendrum',
  'clero': 'Clerodendrum',
  'claradendrum': 'Clerodendrum',
  'clarodendrum': 'Clerodendrum',
  'clarodendron': 'Clerodendrum',
  'clerodendron': 'Clerodendrum',
  'clerodendrom': 'Clerodendrum',

  // Zinnia confusions (very common with microphone voice typing / Indian English Z-J merger)
  'jaya': 'Zinnia',
  'jaiya': 'Zinnia',
  'zinnai': 'Zinnia',
  'zinai': 'Zinnia',
  'jinnia': 'Zinnia',
  'jinia': 'Zinnia',
  'zinia': 'Zinnia',
  'zenia': 'Zinnia',
  'xenia': 'Zinnia',
  'jenia': 'Zinnia',
  'genia': 'Zinnia',
  'zina': 'Zinnia',
  'jina': 'Zinnia',
  'zenna': 'Zinnia',
  'jenna': 'Zinnia',

  // Dahlia confusions
  'gallia': 'Dahlia',
  'dalia': 'Dahlia',
  'delia': 'Dahlia',
  'tahlia': 'Dahlia',
  'dalhia': 'Dahlia',
  'dahliya': 'Dahlia',
  'dolia': 'Dahlia',

  // Hibiscus confusions
  'hebiscas': 'Hibiscus',
  'habiscus': 'Hibiscus',
  'hybiscus': 'Hibiscus',
  'biscas': 'Hibiscus',
  'hibiscas': 'Hibiscus',

  // Bougainvillea
  'boganvilla': 'Bougainvillea',
  'boganvelia': 'Bougainvillea',
  'bouganvillea': 'Bougainvillea',
  'bogainvillea': 'Bougainvillea',
  'bogunvilla': 'Bougainvillea',

  // Plumeria
  'ploomeria': 'Plumeria',
  'plomeria': 'Plumeria',

  // Chrysanthemum
  'chrysunthamum': 'Chrysanthemum',
  'chrysanthamum': 'Chrysanthemum',
  'chrysansemum': 'Chrysanthemum',
  'chrysanthimum': 'Chrysanthemum',
  'chrysantemum': 'Chrysanthemum',
  'chrysenthemum': 'Chrysanthemum',
  'chrysanthemem': 'Chrysanthemum',
  'crysanthemum': 'Chrysanthemum',
  'krisanthemum': 'Chrysanthemum',
  'crishanthemum': 'Chrysanthemum',
  'chrysanthemum': 'Chrysanthemum',
  // Speech recognizer acoustic confusion in Indian English (Google Speech mishears Chrysanthemum as Prashanta/Prashanth)
  'prashanta': 'Chrysanthemum',
  'prashanth': 'Chrysanthemum',
  'prashanthi': 'Chrysanthemum',
  'prashantha': 'Chrysanthemum',
  'prashantam': 'Chrysanthemum',
  'prasant': 'Chrysanthemum',

  // Hydrangea
  'hidrangea': 'Hydrangea',
  'hydranjia': 'Hydrangea',

  // Gerbera
  'jarbera': 'Gerbera',
  'gerbra': 'Gerbera',
  'garbera': 'Gerbera',

  // Anthurium
  'anturium': 'Anthurium',

  // Jasmine
  'jazmin': 'Jasmine',
  'jasmin': 'Jasmine',

  // Marigold
  'merigold': 'Marigold',
  'marigol': 'Marigold',

  // Nelumbo / Lotus
  'nelombo': 'Nelumbo',
  'lotas': 'Lotus',

  // Ipomoea
  'euphoria': 'Ipomoea',
  'euphemia': 'Ipomoea',
  'ipomea': 'Ipomoea',
  'ipomoia': 'Ipomoea',
  'epomea': 'Ipomoea',
  'epomoea': 'Ipomoea',
  'ipomya': 'Ipomoea',
  'ipomeya': 'Ipomoea',
  'hypomoea': 'Ipomoea',
  'hypomea': 'Ipomoea',
  'pomoea': 'Ipomoea',

  // Euphorbia
  'euforbia': 'Euphorbia',
  'uphorbia': 'Euphorbia',
  'uforbia': 'Euphorbia',

  // Ixora
  'exora': 'Ixora',
  'iksora': 'Ixora',

  // Allamanda
  'alamanda': 'Allamanda',

  // Nyctanthes
  'nictanthes': 'Nyctanthes',
  'niktanthes': 'Nyctanthes',

  // Passiflora
  'pasiflora': 'Passiflora',

  // Gomphrena
  'gomfrena': 'Gomphrena',

  // Zephyranthes
  'different': 'Zephyranthes',
  'difference': 'Zephyranthes',
  'differently': 'Zephyranthes',
  'zefirantes': 'Zephyranthes',
  'zephirantes': 'Zephyranthes'
};

/**
 * Domain-Specific Vocabulary Indices:
 * Pre-indexes botanical genera, Mother's spiritual names & keywords, and common names separately
 * so cross-domain noise is eliminated.
 */
const {
  GENUS_INDEX,
  MOTHERS_FULL_NAMES,
  MOTHERS_KEYWORDS_MAP,
  COMMON_NAMES_INDEX
} = (() => {
  const genusMap = new Map();
  const mFull = [];
  const mKeywords = new Map();
  const cNames = new Set();

  for (const f of localFlowerData || []) {
    // 1. Botanical Genera
    if (f.botanical_name) {
      const g = f.botanical_name.trim().split(/\s+/)[0];
      if (g && g.length >= 2 && !genusMap.has(g.toLowerCase())) {
        genusMap.set(g.toLowerCase(), g);
      }
    }

    // 2. Mother's Spiritual Names and Core Keywords
    if (f.mothers_name) {
      const mn = f.mothers_name.trim();
      mFull.push(mn);
      const words = mn.split(/[^a-zA-Z]+/).filter(w => w.length >= 2);
      for (const w of words) {
        const low = w.toLowerCase();
        if (!mKeywords.has(low)) {
          mKeywords.set(low, w);
        }
      }
    }

    // 3. Common Names, Botanical, French & Regional Transliterations
    if (f.common_name) cNames.add(f.common_name.trim());
    if (Array.isArray(f.common_names)) {
      for (const cn of f.common_names) if (cn) cNames.add(cn.trim());
    }
    if (f.botanical_name) cNames.add(f.botanical_name.trim());
    if (f.french_common_name) {
      f.french_common_name.split(';').forEach(fn => {
        if (fn && fn.trim()) cNames.add(fn.trim());
      });
    }
    const reg = f.regional_names || f.regional;
    if (reg && typeof reg === 'object') {
      Object.values(reg).forEach(r => {
        if (r && typeof r === 'object') {
          if (r.primary) cNames.add(r.primary.trim());
          if (r.transliteration) cNames.add(r.transliteration.trim());
          if (r.alt1) cNames.add(r.alt1.trim());
          if (r.alt1_transliteration) cNames.add(r.alt1_transliteration.trim());
        }
      });
    }
  }

  if (englishCommonNamesData && Array.isArray(englishCommonNamesData.names)) {
    for (const name of englishCommonNamesData.names) {
      if (name) cNames.add(name.trim());
    }
  }

  return {
    GENUS_INDEX: genusMap,
    MOTHERS_FULL_NAMES: mFull,
    MOTHERS_KEYWORDS_MAP: mKeywords,
    COMMON_NAMES_INDEX: Array.from(cNames)
  };
})();

/**
 * Cleans spoken filler words like "the flower is", "search for", etc.
 */
function cleanSpokenQuery(rawText) {
  if (!rawText) return '';
  return rawText
    .replace(/[.,!?;:]+$/, '')
    .replace(/^(search for|search|find|show me|look for|flower|the flower|it is|it's)\s+/i, '')
    .trim();
}

/**
 * Core Domain-Aware Speech Matching Function.
 *
 * @param {string} spokenText - Raw text spoken or transcribed by microphone.
 * @param {Array|null} vocabulary - Optional custom candidate list.
 * @param {string} searchType - Domain context: 'genus' | 'mothers' | 'common' | 'auto'.
 * @returns {object} { match: string, score: number, corrected: boolean, original: string }
 */
export function matchSpokenToVocabulary(spokenText, vocabulary = null, searchType = 'auto') {
  if (!spokenText || typeof spokenText !== 'string') {
    return { match: spokenText || '', score: 1.0, corrected: false };
  }

  const clean = cleanSpokenQuery(spokenText);
  if (!clean) {
    return { match: '', score: 1.0, corrected: false };
  }

  const cleanLower = clean.toLowerCase();

  // 1. Direct Speech Recognizer Confusions Dictionary
  if (PHONETIC_SPEECH_CONFUSIONS[cleanLower]) {
    const targetWord = PHONETIC_SPEECH_CONFUSIONS[cleanLower];
    return {
      match: targetWord,
      score: 1.0,
      corrected: true,
      original: clean
    };
  }

  // 2. Check Spelled-Out Letters (e.g. "c l a r" -> "clar", "see" -> "c")
  const punctStripped = clean.replace(/[.,\-_/]/g, ' ');
  const spelledTokens = punctStripped.split(/\s+/).filter(Boolean);

  if (spelledTokens.length >= 2) {
    const spelled = spelledTokens.map(t => {
      const low = t.toLowerCase();
      if (low.length === 1 && low >= 'a' && low <= 'z') return low;
      if (LETTER_NAMES[low]) return LETTER_NAMES[low];
      return null;
    });

    if (spelled.every(t => t !== null)) {
      const combined = spelled.join('');
      return {
        match: combined,
        score: 1.0,
        corrected: combined.toLowerCase() !== cleanLower,
        original: clean
      };
    }
  } else if (spelledTokens.length === 1 && LETTER_NAMES[cleanLower]) {
    const singleLetter = LETTER_NAMES[cleanLower];
    return {
      match: singleLetter,
      score: 1.0,
      corrected: true,
      original: clean
    };
  }

  // Detect search type if auto
  let effectiveType = searchType;
  if (!effectiveType || effectiveType === 'auto') {
    if (Array.isArray(vocabulary) && vocabulary.length > 0 && vocabulary.some(i => i && Boolean(i.genus))) {
      effectiveType = 'genus';
    } else {
      effectiveType = 'auto';
    }
  }

  // 3. Genus Search Mode
  if (effectiveType === 'genus') {
    const genusList = Array.isArray(vocabulary) && vocabulary.length > 0 && (vocabulary[0].genus || vocabulary[0].name)
      ? vocabulary.map(i => i.genus || i.name)
      : Array.from(GENUS_INDEX.values());

    // 3a. Exact match
    for (const g of genusList) {
      if (g.toLowerCase() === cleanLower) {
        return { match: g, score: 1.0, corrected: false, original: clean };
      }
    }

    // Short queries (<= 3 letters, e.g. "h", "hi", "hib", "c", "ro") are partial typed/spelled prefixes.
    // NEVER mutate short prefixes phonetically to another genus!
    if (cleanLower.length <= 3) {
      return { match: clean, score: 1.0, corrected: false, original: clean };
    }

    // 3b. Prefix match (only for 4+ letters, e.g. "hibis" -> "Hibiscus")
    if (cleanLower.length >= 4) {
      const prefixMatches = genusList.filter(g => g.toLowerCase().startsWith(cleanLower));
      if (prefixMatches.length === 1) {
        return { match: prefixMatches[0], score: 0.95, corrected: true, original: clean };
      } else if (prefixMatches.length > 1) {
        return { match: cleanLower, score: 1.0, corrected: false, original: clean };
      }
    }

    // 3c. Phonetic exact match (requires query length >= 4 and similar length)
    if (cleanLower.length >= 4) {
      const pSpoken = phoneticKey(cleanLower);
      for (const g of genusList) {
        if (phoneticKey(g) === pSpoken && Math.abs(g.length - cleanLower.length) <= 3) {
          return { match: g, score: 0.92, corrected: true, original: clean };
        }
      }
    }

    // 3d. Nearest neighbor genus match
    let bestG = null;
    let bestSim = 0;
    for (const g of genusList) {
      const sim = stringSimilarity(cleanLower, g.toLowerCase());
      if (sim > bestSim) {
        bestSim = sim;
        bestG = g;
      }
    }

    if (bestG && bestSim >= 0.78 && Math.abs(bestG.length - cleanLower.length) <= 3) {
      return { match: bestG, score: bestSim, corrected: true, original: clean };
    }

    return { match: clean, score: 0.1, corrected: false, original: clean };
  }

  // 4. Mother's Spiritual Names & Keywords Mode
  if (effectiveType === 'mothers' || effectiveType === 'keyword') {
    // 4a. Exact keyword or full name match
    if (MOTHERS_KEYWORDS_MAP.has(cleanLower)) {
      const exactWord = MOTHERS_KEYWORDS_MAP.get(cleanLower);
      return { match: exactWord, score: 1.0, corrected: exactWord !== clean, original: clean };
    }
    for (const name of MOTHERS_FULL_NAMES) {
      if (name.toLowerCase() === cleanLower) {
        return { match: name, score: 1.0, corrected: name !== clean, original: clean };
      }
    }

    // 4b. Prefix match: if query is a direct prefix of a keyword (e.g. "real" for "Realisation")
    if (cleanLower.length >= 3) {
      const matchingKeywords = [];
      for (const [kLow, orig] of MOTHERS_KEYWORDS_MAP.entries()) {
        if (kLow.startsWith(cleanLower)) matchingKeywords.push(orig);
      }
      if (matchingKeywords.length === 1) {
        return { match: matchingKeywords[0], score: 0.95, corrected: true, original: clean };
      }
      if (matchingKeywords.length > 1) {
        return { match: clean, score: 0.95, corrected: false, original: clean };
      }
    }

    // 4c. Short words (length <= 4) are strictly protected against accidental mutation
    if (cleanLower.length <= 4) {
      return { match: clean, score: 1.0, corrected: false, original: clean };
    }

    // 4d. Nearest keyword match (require length >= 5 and similarity >= 0.80)
    let bestWord = null;
    let bestWordSim = 0;
    for (const [kLow, orig] of MOTHERS_KEYWORDS_MAP.entries()) {
      const sim = stringSimilarity(cleanLower, kLow);
      if (sim > bestWordSim) {
        bestWordSim = sim;
        bestWord = orig;
      }
    }

    // 4e. Nearest full name match
    let bestName = null;
    let bestNameSim = 0;
    for (const name of MOTHERS_FULL_NAMES) {
      const sim = stringSimilarity(cleanLower, name);
      if (sim > bestNameSim) {
        bestNameSim = sim;
        bestName = name;
      }
    }

    if (bestWordSim >= 0.80 && bestWordSim >= bestNameSim) {
      return { match: bestWord, score: bestWordSim, corrected: true, original: clean };
    }
    if (bestNameSim >= 0.80) {
      return { match: bestName, score: bestNameSim, corrected: true, original: clean };
    }

    return { match: clean, score: 0.1, corrected: false, original: clean };
  }

  // 5. Common Names Mode
  if (effectiveType === 'common') {
    const commonList = Array.isArray(vocabulary) && vocabulary.length > 0
      ? vocabulary.map(i => (typeof i === 'string' ? i : i.name || i.key)).filter(Boolean)
      : COMMON_NAMES_INDEX;

    for (const cn of commonList) {
      if (cn.toLowerCase() === cleanLower) {
        return { match: cn, score: 1.0, corrected: false, original: clean };
      }
    }

    // Prefix match
    if (cleanLower.length >= 3) {
      const pfx = commonList.filter(cn => cn.toLowerCase().startsWith(cleanLower));
      if (pfx.length === 1) return { match: pfx[0], score: 0.95, corrected: true, original: clean };
      if (pfx.length > 1) return { match: clean, score: 0.95, corrected: false, original: clean };
    }

    // Short word protection
    if (cleanLower.length <= 4) {
      return { match: clean, score: 1.0, corrected: false, original: clean };
    }

    let bestCN = null;
    let bestSim = 0;
    for (const cn of commonList) {
      const sim = stringSimilarity(cleanLower, cn.toLowerCase());
      if (sim > bestSim) {
        bestSim = sim;
        bestCN = cn;
      }
    }

    if (bestCN && bestSim >= 0.75) {
      return { match: bestCN, score: bestSim, corrected: true, original: clean };
    }

    return { match: clean, score: 0.1, corrected: false, original: clean };
  }

  // 6. Fallback (Auto Mode): Check Mother's keywords, then genus
  if (MOTHERS_KEYWORDS_MAP.has(cleanLower)) {
    return { match: MOTHERS_KEYWORDS_MAP.get(cleanLower), score: 1.0, corrected: false, original: clean };
  }
  if (GENUS_INDEX.has(cleanLower)) {
    return { match: GENUS_INDEX.get(cleanLower), score: 1.0, corrected: false, original: clean };
  }

  if (cleanLower.length >= 5) {
    let bestFallback = null;
    let bestSim = 0;
    for (const [kLow, orig] of MOTHERS_KEYWORDS_MAP.entries()) {
      const sim = stringSimilarity(cleanLower, kLow);
      if (sim > bestSim) {
        bestSim = sim;
        bestFallback = orig;
      }
    }
    if (bestFallback && bestSim >= 0.80) {
      return { match: bestFallback, score: bestSim, corrected: true, original: clean };
    }
  }

  return { match: clean, score: 0.1, corrected: false, original: clean };
}
