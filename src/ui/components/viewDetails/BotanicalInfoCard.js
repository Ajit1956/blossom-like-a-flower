import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { styles } from './viewDetailsModalStyles';
import GenusWebPickerModal from '../GenusWebPickerModal';

export default function BotanicalInfoCard({
  genus,
  species,
  plantType,
  fragrance,
  floweringSeason,
  bloomTime,
  primaryColor
}) {
  const [showWebPicker, setShowWebPicker] = useState(false);

  return (
    <View style={styles.botanicalCard}>
      <Text style={styles.botanicalTitle}>Botanical Info</Text>

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>a) Genus:</Text>
        <TouchableOpacity 
          onPress={() => setShowWebPicker(true)} 
          activeOpacity={0.7}
        >
          <Text style={[styles.infoValue, styles.italicHighlight, { color: '#38BDF8', textDecorationLine: 'underline' }]}>
            {genus} ↗
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>b) Species:</Text>
        <Text style={[styles.infoValue, styles.italicHighlight]}>{species}</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>c) Plant type:</Text>
        <Text style={styles.infoValue}>{plantType}</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>d) Fragrance:</Text>
        <Text style={styles.infoValue}>{fragrance}</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>e) Flowering season:</Text>
        <Text style={styles.infoValue}>{floweringSeason}</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>f) Bloom time:</Text>
        <Text style={styles.infoValue}>{bloomTime}</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>g) Color:</Text>
        <Text style={styles.infoValue}>{primaryColor}</Text>
      </View>

      <GenusWebPickerModal
        visible={showWebPicker}
        genus={genus}
        onClose={() => setShowWebPicker(false)}
      />
    </View>
  );
}
