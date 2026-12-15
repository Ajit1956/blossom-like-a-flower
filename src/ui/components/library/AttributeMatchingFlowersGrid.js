import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import FlowerImage from '../FlowerImage';
import { formatFlowerName } from '../textUtils';
import { styles } from './attributeFilterStyles';

export default function AttributeMatchingFlowersGrid({
  matchingFlowers = [],
  localFlowerData = [],
  onSelectFlower
}) {
  if (matchingFlowers.length === 0) {
    return (
      <View style={styles.noResultsBox}>
        <Text style={styles.noResultsText}>No flowers match all selected attributes.</Text>
      </View>
    );
  }

  return (
    <View style={styles.resultsGrid}>
      {matchingFlowers.map(f => {
        const fid = String(f.id || '').padStart(3, '0');
        const localMatch = (localFlowerData || []).find(lm => String(lm.id || '').padStart(3, '0') === fid);
        const imgUrl = f.image_url || (localMatch ? localMatch.image_url : null);
        const mothersName = formatFlowerName(f.mothers_name || f.mothersName || f.common_name || 'Flower');

        return (
          <TouchableOpacity
            key={f.id}
            style={styles.flowerCard}
            onPress={() => onSelectFlower && onSelectFlower(f)}
            activeOpacity={0.75}
          >
            <View style={styles.imageWrapper}>
              <FlowerImage
                flower={f}
                imageUrl={imgUrl}
                style={styles.cardImage}
                contentFit="cover"
                transition={200}
              />
              {fid ? (
                <View style={styles.idBadgeBottomRight}>
                  <Text style={styles.idBadgeText}>{fid}</Text>
                </View>
              ) : null}
            </View>

            <View style={styles.cardContent}>
              <Text style={styles.mothersNameText} numberOfLines={2}>{mothersName}</Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
