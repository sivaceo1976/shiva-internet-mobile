import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { SHOP_INFO } from '../constants/config';
import { Colors, Radius, Shadow, Spacing } from '../constants/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { ShopSettings } from '../types/api';
import { openPhoneCall, openWhatsApp } from '../utils/format';

interface ContactSheetModalProps {
  visible: boolean;
  onClose: () => void;
  shop?: ShopSettings | null;
}

export function ContactSheetModal({ visible, onClose, shop }: ContactSheetModalProps) {
  const insets = useSafeAreaInsets();
  const { t, ta, en, mode } = useLanguage();

  const shopName = shop?.shop_name || SHOP_INFO.name;
  const phone = shop?.phone || SHOP_INFO.phone;
  const whatsapp = shop?.whatsapp || SHOP_INFO.whatsappNumber;
  const address = shop?.address
    ? `${shop.address}${shop.landmark ? ` (${shop.landmark})` : ''}${shop.city_state ? `, ${shop.city_state}` : ''}`
    : SHOP_INFO.address;
  const workingHours = shop?.working_hours || SHOP_INFO.workingHours;

  const handleWhatsApp = () => {
    void openWhatsApp(
      `Hello ${shopName}, I need assistance with an online service.`,
      whatsapp,
    );
  };

  const handleCall = () => {
    void openPhoneCall(phone);
  };

  return (
    <Modal
      visible={visible}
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
            { paddingBottom: Math.max(insets.bottom, Spacing.lg) + Spacing.sm },
          ]}
        >
          <View style={styles.handle} />

          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <Text style={styles.kicker}>
                {mode === 'ta' ? ta('directSupport') : 'DIRECT SUPPORT'}
              </Text>
              <Text style={styles.title}>{shopName}</Text>
              <Text style={styles.titleTa}>{SHOP_INFO.nameTa}</Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={t('close')}
              onPress={onClose}
              style={styles.closeBtn}
              activeOpacity={0.8}
            >
              <Ionicons name="close" size={22} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={handleWhatsApp}
              activeOpacity={0.86}
              style={styles.whatsappBtn}
            >
              <Ionicons name="logo-whatsapp" size={21} color="#FFFFFF" />
              <Text style={styles.whatsappBtnText}>
                {mode === 'en' ? en('chatOnWhatsApp') : `${en('chatOnWhatsApp')} / ${ta('chatOnWhatsApp')}`}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              onPress={handleCall}
              activeOpacity={0.86}
              style={styles.callBtn}
            >
              <Ionicons name="call" size={19} color="#FFFFFF" />
              <Text style={styles.callBtnText}>
                {mode === 'ta' ? `${ta('callCenter')} ${phone}` : `Call ${phone}`}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons
                name="location-outline"
                size={18}
                color={Colors.primary}
                style={styles.infoIcon}
              />
              <Text style={styles.infoText}>{address}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Ionicons
                name="time-outline"
                size={18}
                color={Colors.primary}
                style={styles.infoIcon}
              />
              <Text style={styles.infoText}>{workingHours}</Text>
            </View>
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
    borderTopLeftRadius: Radius.xl + 6,
    borderTopRightRadius: Radius.xl + 6,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm + 2,
    gap: Spacing.lg,
    ...Shadow.card,
  },
  handle: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: Radius.full,
    backgroundColor: Colors.borderStrong,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  headerText: {
    flex: 1,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
    color: Colors.primary,
    marginBottom: 2,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: Colors.text,
  },
  titleTa: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.indigoText,
    marginTop: 2,
  },
  closeBtn: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    gap: Spacing.md,
  },
  whatsappBtn: {
    minHeight: 52,
    borderRadius: Radius.lg,
    backgroundColor: Colors.whatsapp,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: Spacing.lg,
    ...Shadow.subtle,
  },
  whatsappBtnText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  callBtn: {
    minHeight: 52,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: Spacing.lg,
    ...Shadow.subtle,
  },
  callBtnText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  infoCard: {
    backgroundColor: Colors.background,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md + 2,
    gap: Spacing.sm + 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm + 2,
  },
  infoIcon: {
    marginTop: 1,
  },
  infoText: {
    flex: 1,
    fontSize: 12.5,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
});
