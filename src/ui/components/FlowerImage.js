import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { getLocalFlowerImage } from '../../../assets/flowers';

/**
 * Resolves both the primary source and instant offline placeholder for a flower.
 */
export function getFlowerImageSources(flower, customUri) {
  if (customUri) {
    return {
      source: { uri: customUri },
      placeholder: null,
    };
  }
  const id = flower?.id;
  const remoteUrl = (flower?.image_url || flower?.imageUrl || flower?.photo_url || '').trim();
  const localAsset = getLocalFlowerImage(id);

  return {
    source: remoteUrl ? { uri: remoteUrl } : localAsset,
    placeholder: localAsset,
    localAsset,
  };
}

/**
 * Robust, offline-first FlowerImage component.
 * - When online: loads from cloud URL while instantly displaying local placeholder.
 * - When offline or if network fails: gracefully and silently renders the local bundled WebP asset.
 */
export default function FlowerImage({
  flower,
  flowerId,
  imageUrl,
  style,
  contentFit = 'cover',
  priority = 'normal',
  transition = 150,
  cachePolicy = 'memory-disk',
  recyclingKey,
  borderRadius,
  onLoad,
  onError,
}) {
  const id = flowerId || flower?.id;
  const remoteUrl = (imageUrl || flower?.image_url || flower?.imageUrl || flower?.photo_url || '').trim();
  const localAsset = getLocalFlowerImage(id);

  const [hasRemoteFailed, setHasRemoteFailed] = useState(false);

  // Reset failure state whenever flower ID or remote URL changes
  React.useEffect(() => {
    setHasRemoteFailed(false);
  }, [id, remoteUrl]);

  // If remote URL is valid and hasn't failed, use it; otherwise fallback directly to local asset
  let primarySource = null;
  if (!hasRemoteFailed && remoteUrl) {
    primarySource = { uri: remoteUrl };
  } else if (localAsset) {
    primarySource = localAsset;
  }

  // If both remote and local are completely missing
  if (!primarySource && !localAsset) {
    return (
      <View style={[styles.placeholder, style, borderRadius ? { borderRadius } : null]}>
        <Text style={styles.placeholderText}>No Image</Text>
      </View>
    );
  }

  return (
    <Image
      source={primarySource || localAsset}
      placeholder={localAsset}
      placeholderContentFit={contentFit}
      style={[style, borderRadius ? { borderRadius } : null]}
      contentFit={contentFit}
      cachePolicy={cachePolicy}
      priority={priority}
      transition={transition}
      recyclingKey={recyclingKey || (id ? String(id) : undefined)}
      onLoad={onLoad}
      onError={(e) => {
        if (!hasRemoteFailed && localAsset) {
          setHasRemoteFailed(true);
        }
        if (onError) onError(e);
      }}
    />
  );
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: '#374151',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '500',
  },
});
