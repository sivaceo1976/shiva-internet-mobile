import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Shadow, Spacing } from '../constants/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { ServiceItem } from '../types/api';
import { formatInr, openPhoneCall, openWhatsApp } from '../utils/format';

interface ServiceDetailModalProps {
  service: ServiceItem | null;
  onClose: () => void;
}

export function ServiceDetailModal({ service, onClose }: ServiceDetailModalProps) {
  const insets = useSafeAreaInsets();
  const { t } = useLanguage();

  if (!service) return null;

  const sortedDocs = [...(service.documents || [])].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
  );

  const handleWhatsApp = () => {
    const msg = `வணக்கம் / Hi Shiva Internet, I want to apply for: ${service.title} (Fee: ${formatInr(service.fee_inr)}). Please share next steps.`;
    void openWhatsApp(msg);
  };

  return (
    <Modal
      visible={!!service}
      animationType="slide"
      transparent
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropTap} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, Spacing.lg) },
          ]}
        >
          <View style={styles.handle} />

          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.category}>{service.category}</Text>
              <Text style={styles.title}>{service.title}</Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={t('close')}
              onPress={onClose}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={22} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.statsRow}>
              <View style={[styles.statBox, styles.statBoxFee]}>
                <Text style={styles.statLabel}>{t('serviceFee')}</Text>
                <Text style={styles.statFeeValue}>{formatInr(service.fee_inr)}</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>{t('processingTime')}</Text>
                <Text style={styles.statValue} numberOfLines={2}>
                  {service.processing_time || '—'}
                </Text>
              </View>
            </View>

            {service.description ? (
              <Text style={styles.description}>{service.description}</Text>
            ) : service.short_description ? (
              <Text style={styles.description}>{service.short_description}</Text>
            ) : null}

            <View style={styles.sectionHeader}>
              <Ionicons name="document-text-outline" size={18} color={Colors.primary} />
              <Text style={styles.sectionTitle}>
                {t('requiredDocs')} ({sortedDocs.length})
              </Text>
            </View>

            {sortedDocs.length === 0 ? (
              <View style={styles.emptyDocs}>
                <Text style={styles.emptyDocsText}>
                  No specific documents listed. Contact our center for details.
                </Text>
              </View>
            ) : (
              <View style={styles.docList}>
                {sortedDocs.map((doc) => (
                  <View key={doc.id} style={styles.docCard}>
                    <View style={styles.docTopRow}>
                      <Text style={styles.docLabel}>{doc.label}</Text>
                      <View
                        style={[
                          styles.docBadge,
                          doc.is_mandatory ? styles.docMandatory : styles.docOptional,
                        ]}
                      >
                        <Text
                          style={[
                            styles.docBadgeText,
                            doc.is_mandatory
                              ? styles.docMandatoryText
                              : styles.docOptionalText,
                          ]}
                        >
                          {doc.is_mandatory ? t('mandatory') : t('optional')}
                        </Text>
                      </View>
                    </View>
                    {doc.description ? (
                      <Text style={styles.docDesc}>{doc.description}</Text>
                    ) : null}
                    <Text style={styles.docMeta}>
                      {doc.allowed_formats || 'PDF, JPG, PNG'} • Max {doc.max_size_mb || 5} MB
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => void openPhoneCall()}
              style={styles.callBtn}
              activeOpacity={0.85}
            >
              <Ionicons name="call-outline" size={18} color={Colors.primary} />
              <Text style={styles.callBtnText}>{t('callCenter')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              onPress={handleWhatsApp}
              style={styles.whatsappBtn}
              activeOpacity={0.85}
            >
              <Ionicons name="logo-whatsapp" size={19} color="#FFFFFF" />
              <Text style={styles.whatsappBtnText}>{t('applyOnWhatsApp')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.52)',
    justifyContent: 'flex-end',
  },
  backdropTap: {
    flex: 1,
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl + 4,
    borderTopRightRadius: Radius.xl + 4,
    maxHeight: '86%',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    ...Shadow.card,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 4,
    borderRadius: Radius.full,
    backgroundColor: Colors.borderStrong,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerText: {
    flex: 1,
  },
  category: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
    lineHeight: 24,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flexShrink: 1,
  },
  scrollContent: {
    paddingVertical: Spacing.lg,
    gap: Spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statBoxFee: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primaryBorder,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
    marginBottom: 3,
  },
  statFeeValue: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 2,
  },
  description: {
    fontSize: 13.5,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.xs,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text,
  },
  docList: {
    gap: Spacing.sm,
  },
  docCard: {
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  docTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  docLabel: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.text,
    lineHeight: 19,
  },
  docBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  docMandatory: {
    backgroundColor: Colors.errorBg,
  },
  docOptional: {
    backgroundColor: Colors.surfaceAlt,
  },
  docBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  docMandatoryText: {
    color: Colors.errorDark,
  },
  docOptionalText: {
    color: Colors.textMuted,
  },
  docDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
    lineHeight: 17,
  },
  docMeta: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 6,
    fontWeight: '600',
  },
  emptyDocs: {
    padding: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceAlt,
  },
  emptyDocsText: {
    fontSize: 12.5,
    color: Colors.textMuted,
  },
  footer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: Spacing.lg,
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.primaryBorder,
    backgroundColor: Colors.primaryLight,
  },
  callBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  whatsappBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.whatsapp,
  },
  whatsappBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
