import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  Platform
} from 'react-native';
import { BOTANICAL_SITES, openBotanicalSite } from '../../utils/botanicalWebHelper';

export default function GenusWebPickerModal({ visible, genus, onClose }) {
  if (!visible || !genus) return null;

  const cleanGenus = String(genus).replace(/\(.*?\)/g, '').trim();

  const handleSelectSite = async (siteId) => {
    if (onClose) onClose();
    // Slight tick delay so modal dismisses smoothly before browser opens
    setTimeout(() => {
      openBotanicalSite(siteId, cleanGenus);
    }, 100);
  };

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalCard}>
              {/* Top Handle Bar */}
              <View style={styles.handleBar} />

              {/* Header */}
              <View style={styles.header}>
                <View style={styles.iconCircle}>
                  <Text style={styles.headerIcon}>🌐</Text>
                </View>
                <View style={styles.headerTextCol}>
                  <Text style={styles.title} numberOfLines={1}>
                    Explore "{cleanGenus}"
                  </Text>
                  <Text style={styles.subtitle}>
                    Select a botanical site to view images & regional names:
                  </Text>
                </View>
              </View>

              {/* 3 Botanical Site Options */}
              <View style={styles.optionsList}>
                {BOTANICAL_SITES.map((site) => (
                  <TouchableOpacity
                    key={site.id}
                    style={[styles.siteCard, { borderColor: `${site.accentColor}33` }]}
                    activeOpacity={0.72}
                    onPress={() => handleSelectSite(site.id)}
                  >
                    <View style={[styles.siteIconBox, { backgroundColor: `${site.accentColor}1A` }]}>
                      <Text style={styles.siteIcon}>{site.icon}</Text>
                    </View>

                    <View style={styles.siteInfo}>
                      <View style={styles.siteTitleRow}>
                        <Text style={styles.siteName}>{site.name}</Text>
                        <View style={[styles.siteBadge, { backgroundColor: `${site.accentColor}22` }]}>
                          <Text style={[styles.siteBadgeText, { color: site.accentColor }]}>
                            {site.badge}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.siteDescription} numberOfLines={2}>
                        {site.description}
                      </Text>
                    </View>

                    <Text style={styles.arrowIcon}>↗</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Close / Cancel Button */}
              <TouchableOpacity
                style={styles.cancelBtn}
                activeOpacity={0.8}
                onPress={onClose}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 8, 16, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#131B2E',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingVertical: 18,
    paddingHorizontal: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.5,
        shadowRadius: 18
      },
      android: {
        elevation: 14
      }
    })
  },
  handleBar: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignSelf: 'center',
    marginBottom: 14
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  headerIcon: {
    fontSize: 22
  },
  headerTextCol: {
    flex: 1
  },
  title: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.2
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 12.5,
    marginTop: 2,
    lineHeight: 16
  },
  optionsList: {
    gap: 10,
    marginBottom: 16
  },
  siteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.035)',
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 12
  },
  siteIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    flexShrink: 0
  },
  siteIcon: {
    fontSize: 20
  },
  siteInfo: {
    flex: 1,
    paddingRight: 6
  },
  siteTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 3
  },
  siteName: {
    color: '#F1F5F9',
    fontSize: 14.5,
    fontWeight: '700'
  },
  siteBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8
  },
  siteBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.2
  },
  siteDescription: {
    color: '#94A3B8',
    fontSize: 11.5,
    lineHeight: 15
  },
  arrowIcon: {
    color: '#38BDF8',
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 4
  },
  cancelBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)'
  },
  cancelBtnText: {
    color: '#CBD5E1',
    fontSize: 14,
    fontWeight: '600'
  }
});
