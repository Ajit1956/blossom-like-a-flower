import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import DashboardBtn from '../DashboardBtn';
import {
  HUMAN_PSYCHOLOGY_CATEGORIES,
  HIGHER_HEMISPHERE_PLANES,
  LOWER_HEMISPHERE_PLANES,
  PARTS_OF_BEING_INSTRUMENTS
} from '../libraryConstants';
import { styles, ROW_PALETTE } from './categoryGridStyles';

export default function PlanesGridView({ exploreView, onSelectQuality }) {
  const rowPalette = ROW_PALETTE;

  if (exploreView === 'human_difficulties') {
    const currentCategory = HUMAN_PSYCHOLOGY_CATEGORIES.find(c => c.title === 'Difficulties');
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          {currentCategory?.attributes?.map(attribute => (
            <DashboardBtn 
              key={attribute} 
              title={attribute} 
              onPress={() => onSelectQuality(attribute)} 
              color="#FC8181" 
            />
          ))}
        </View>
      </ScrollView>
    );
  }

  if (exploreView === 'higher_hemisphere') {
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionHeader, { marginTop: 12, marginBottom: 12 }]}>HIGHER HEMISPHERE</Text>
        <View style={[styles.groupedCardBox, { backgroundColor: '#131C2A', borderColor: '#ED8936', borderWidth: 1.5, marginBottom: 14 }]}>
          <View style={styles.groupedCardBody}>
            {HIGHER_HEMISPHERE_PLANES.map((plane, pIdx) => {
              const rowColor = rowPalette[pIdx % rowPalette.length];
              return (
                <TouchableOpacity
                  key={plane}
                  style={[
                    styles.groupedRowItem,
                    pIdx < HIGHER_HEMISPHERE_PLANES.length - 1 && styles.groupedRowBorder
                  ]}
                  onPress={() => onSelectQuality(plane)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.groupedRowText, { color: rowColor.text }]}>{plane}</Text>
                  <Text style={[styles.groupedRowArrow, { color: rowColor.arrow }]}>➔</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>
    );
  }

  if (exploreView === 'lower_hemisphere') {
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionHeader, { marginTop: 12, marginBottom: 12 }]}>LOWER HEMISPHERE</Text>
        <View style={[styles.groupedCardBox, { backgroundColor: '#131C2A', borderColor: '#ED8936', borderWidth: 1.5, marginBottom: 14 }]}>
          <View style={styles.groupedCardBody}>
            {LOWER_HEMISPHERE_PLANES.map((plane, pIdx) => {
              const rowColor = rowPalette[pIdx % rowPalette.length];
              return (
                <TouchableOpacity
                  key={plane}
                  style={[
                    styles.groupedRowItem,
                    pIdx < LOWER_HEMISPHERE_PLANES.length - 1 && styles.groupedRowBorder
                  ]}
                  onPress={() => onSelectQuality(plane)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.groupedRowText, { color: rowColor.text }]}>{plane}</Text>
                  <Text style={[styles.groupedRowArrow, { color: rowColor.arrow }]}>➔</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>
    );
  }

  if (exploreView === 'parts_of_being' || exploreView === 'human_being') {
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionHeader, { marginTop: 12, marginBottom: 12 }]}>PARTS OF THE BEING</Text>
        <View style={[styles.groupedCardBox, { backgroundColor: '#131C2A', borderColor: '#F6E05E', borderWidth: 1.5, marginBottom: 14 }]}>
          <View style={styles.groupedCardBody}>
            {PARTS_OF_BEING_INSTRUMENTS.map((part, pIdx) => {
              const title = typeof part === 'string' ? part : part.label || part.title;
              const color = typeof part === 'object' && part.color ? part.color : '#4299E1';
              return (
                <TouchableOpacity
                  key={title}
                  style={[
                    styles.groupedRowItem,
                    pIdx < PARTS_OF_BEING_INSTRUMENTS.length - 1 && styles.groupedRowBorder
                  ]}
                  onPress={() => onSelectQuality(title)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.groupedRowText, { color: color }]}>{title}</Text>
                  <Text style={[styles.groupedRowArrow, { color: color }]}>➔</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>
    );
  }

  return null;
}
