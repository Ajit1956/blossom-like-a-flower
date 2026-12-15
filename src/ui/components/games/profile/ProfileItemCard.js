import React from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { styles } from './profileSwitcherStyles.js';

export default function ProfileItemCard({
  profile,
  isActive,
  isEditing,
  editNameText,
  onSelectProfile,
  onStartEditing,
  onChangeEditText,
  onSaveName,
  onCancelEdit,
}) {
  return (
    <View
      style={[
        styles.profileCard,
        isActive && styles.profileCardActive,
      ]}
    >
      <TouchableOpacity
        style={styles.profileCardContent}
        onPress={() => onSelectProfile(profile)}
        activeOpacity={0.8}
      >
        <View style={styles.avatarBadge}>
          <Text style={styles.avatarText}>{profile.badge || '🌸'}</Text>
        </View>

        <View style={styles.profileInfo}>
          {isEditing ? (
            <View style={styles.editRow}>
              <TextInput
                style={styles.nameInput}
                value={editNameText}
                onChangeText={onChangeEditText}
                autoFocus
                maxLength={20}
                placeholder="Enter name"
                placeholderTextColor="#94A3B8"
              />
              <TouchableOpacity
                style={styles.btnSaveName}
                onPress={() => onSaveName(profile.id)}
              >
                <Text style={styles.btnSaveNameText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnCancelName}
                onPress={onCancelEdit}
              >
                <Text style={styles.btnCancelNameText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.nameRow}>
                <Text
                  style={[
                    styles.profileName,
                    isActive && styles.profileNameActive,
                  ]}
                  numberOfLines={1}
                >
                  {profile.name}
                </Text>
                {isActive && (
                  <View style={styles.activeTag}>
                    <Text style={styles.activeTagText}>CURRENT</Text>
                  </View>
                )}
              </View>

              <Text style={styles.profileStats}>
                Level {profile.unlockedLevel || 1} • {profile.masteredCount || 0} Mastered • {profile.totalScore || 0} pts
              </Text>
            </>
          )}
        </View>
      </TouchableOpacity>

      {!isEditing && (
        <TouchableOpacity
          style={styles.renameBtn}
          onPress={() => onStartEditing(profile)}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.renameBtnText}>✏️</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
