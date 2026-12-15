import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import {
  getProfilesList,
  setActiveProfileId,
  updateProfileName,
} from './gameHelpers.js';
import ProfileItemCard from './profile/ProfileItemCard.js';
import { styles } from './profile/profileSwitcherStyles.js';

export default function ProfileSwitcherModal({
  visible,
  onClose,
  onProfileSwitched,
  currentProfileId,
}) {
  const [profiles, setProfiles] = useState([]);
  const [editingProfileId, setEditingProfileId] = useState(null);
  const [editNameText, setEditNameText] = useState('');

  const loadProfiles = async () => {
    const list = await getProfilesList();
    setProfiles(list);
  };

  useEffect(() => {
    if (visible) {
      loadProfiles();
      setEditingProfileId(null);
      setEditNameText('');
    }
  }, [visible, currentProfileId]);

  const handleSelectProfile = async (profile) => {
    if (profile.id === currentProfileId) {
      onClose();
      return;
    }
    await setActiveProfileId(profile.id);
    if (onProfileSwitched) {
      onProfileSwitched(profile);
    }
    onClose();
  };

  const handleStartEditing = (profile) => {
    setEditingProfileId(profile.id);
    setEditNameText(profile.name);
  };

  const handleSaveName = async (profileId) => {
    const trimmed = editNameText.trim();
    if (!trimmed) {
      setEditingProfileId(null);
      return;
    }
    await updateProfileName(profileId, trimmed);
    await loadProfiles();
    setEditingProfileId(null);
    if (profileId === currentProfileId && onProfileSwitched) {
      const active = profiles.find(p => p.id === profileId);
      if (active) onProfileSwitched({ ...active, name: trimmed });
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Player Profiles</Text>
              <Text style={styles.headerSubtitle}>
                Play independently on this phone
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              activeOpacity={0.7}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Profiles List */}
          <View style={styles.profilesList}>
            {profiles.map((profile) => (
              <ProfileItemCard
                key={profile.id}
                profile={profile}
                isActive={profile.id === currentProfileId}
                isEditing={editingProfileId === profile.id}
                editNameText={editNameText}
                onSelectProfile={handleSelectProfile}
                onStartEditing={handleStartEditing}
                onChangeEditText={setEditNameText}
                onSaveName={handleSaveName}
                onCancelEdit={() => setEditingProfileId(null)}
              />
            ))}
          </View>

          {/* Explanatory Footer */}
          <View style={styles.footerNoteContainer}>
            <Text style={styles.footerNote}>
              💡 Each player has separate flower mastery, scores, and lesson progress. Switching profiles changes active progress immediately.
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}
