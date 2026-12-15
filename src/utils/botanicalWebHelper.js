import { Linking, Alert } from 'react-native';

/**
 * Curated list of top 3 botanical websites for Indian flora exploration.
 */
export const BOTANICAL_SITES = [
  {
    id: 'foi',
    name: 'Flowers of India',
    badge: 'Popular & Regional',
    icon: '🌸',
    accentColor: '#F43F5E',
    description: 'Regional names in Indian languages, photos & common garden varieties',
    getUrl: (genus) => `https://www.google.com/search?q=${encodeURIComponent(`${genus} flowers of india`)}`
  },
  {
    id: 'eflora',
    name: 'eFlora of India',
    badge: 'Species & Varieties',
    icon: '🌿',
    accentColor: '#10B981',
    description: 'Exhaustive checklist of Indian species, botanical keys & field photos',
    getUrl: (genus) => `https://www.google.com/search?q=${encodeURIComponent(`${genus} efloraofindia`)}`
  },
  {
    id: 'wiki',
    name: 'Wikipedia',
    badge: 'Overview & Photos',
    icon: '📖',
    accentColor: '#38BDF8',
    description: 'Overview, high-res photos, species, cultivation & cultural uses',
    getUrl: (genus) => {
      const cap = genus.trim().charAt(0).toUpperCase() + genus.trim().slice(1);
      return `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(cap)}`;
    }
  }
];

/**
 * Safely opens a specific botanical website for a genus.
 */
export async function openBotanicalSite(siteId, genusName) {
  if (!genusName || typeof genusName !== 'string') return;

  const cleanGenus = genusName.replace(/\(.*?\)/g, '').trim();
  if (!cleanGenus) return;

  const site = BOTANICAL_SITES.find(s => s.id === siteId) || BOTANICAL_SITES[0];
  const url = site.getUrl(cleanGenus);

  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert('Unable to open link', 'Please check your default browser.');
    }
  } catch (err) {
    console.warn('[botanicalWebHelper] Linking failed:', err);
    // If canOpenURL threw or failed, attempt direct openURL as fallback
    try {
      await Linking.openURL(url);
    } catch (_) {
      Alert.alert('Unable to open link', 'Please check your internet connection.');
    }
  }
}

/**
 * Legacy helper for direct Flowers of India opening.
 */
export async function openGenusInFlowersOfIndia(genusName) {
  return openBotanicalSite('foi', genusName);
}

export default openBotanicalSite;
