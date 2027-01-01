import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SHOP_INFO } from '../constants/config';
import { Colors, Radius, Shadow, Spacing } from '../constants/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { fetchShopSettings } from '../services/api';
import { saveCachedShopSettings } from '../services/storage';
import { ShopSettings } from '../types/api';
import { openUpiPayment, resolveQrUrl } from '../utils/format';

interface QuickPayModalProps {
  visible: boolean;
  onClose: () => void;
  shop: ShopSettings | null;
  onShopUpdated?: (settings: ShopSettings) => void;
}

export function QuickPayModal({
  visible,
  onClose,
  shop,
  onShopUpdated,
}: QuickPayModalProps) {
  const { ta, en, mode } = useLanguage();
  const [liveShop, setLiveShop] = useState<ShopSettings | null>(shop);
  const [loadingQr, setLoadingQr] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);

  useEffect(() => {
    setLiveShop(shop);
    setQrFailed(false);
  }, [shop]);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    setLoadingQr(true);
    setQrFailed(false);

    fetchShopSettings()
      .then((settings) => {
        if (!active) return;
        setLiveShop(settings);
        void saveCachedShopSettings(settings);
        onShopUpdated?.(settings);
      })
      .catch(() => {
        // Fallback to cached shop settings / default UPI ID.
      })
      .finally(() => {
        if (active) setLoadingQr(false);
      });

    return () => {
      active = false;
    };
  }, [visible, onShopUpdated]);

  const upiId = liveShop?.upi_id?.trim() || SHOP_INFO.upiId;
  const payeeName = liveShop?.upi_payee_name?.trim() || liveShop?.shop_name || SHOP_INFO.upiPayeeName;
  const qrUrl = !qrFailed ? resolveQrUrl(liveShop?.upi_qr_url) : null;

  const handleShareUpi = async () => {
    try {
      await Share.share({
        message: upiId,
        title: `${payeeName} UPI ID`,
      });
    } catch {
      // User dismissed share sheet.
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.card}>
          {/* Indigo/Violet Header matching PWA MobileHomeView Pay Modal */}
          <View style={styles.header}>
            <View style={styles.headerAccent} />
            <View style={styles.headerLeft}>
              <View style={styles.headerIconBox}>
                <Ionicons name="qr-code-outline" size={20} color="#FFFFFF" />
              </View>
              <View style={styles.headerTitleBlock}>
                <Text style={styles.headerTitle} numberOfLines={1}>
                  {mode === 'en' ? en('payNowTitle') : ta('payNowTitle')}
                </Text>
                <Text style={styles.headerSub} numberOfLines={1}>
                  {payeeName}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Close payment modal"
              onPress={onClose}
              style={styles.closeBtn}
              activeOpacity={0.8}
            >
              <Ionicons name="close" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Body */}
          <View style={styles.body}>
            {qrUrl ? (
              <View style={styles.qrFrame}>
                <Image
                  source={{ uri: qrUrl }}
                  style={styles.qrImage}
                  resizeMode="contain"
                  onError={() => setQrFailed(true)}
                  accessibilityLabel="Shiva Internet Center UPI QR Code"
                />
              </View>
            ) : (
              <View style={styles.qrFallback}>
                {loadingQr ? (
                  <ActivityIndicator size="small" color={Colors.primary} />
                ) : (
                  <View style={styles.qrFallbackIconWrap}>
                    <Ionicons name="phone-portrait-outline" size={34} color={Colors.primary} />
                  </View>
                )}
                <Text style={styles.qrFallbackTitle}>
                  {mode === 'ta' ? 'நேரடி UPI கட்டணம்' : 'Instant UPI Payment'}
                </Text>
                <Text style={styles.qrFallbackSub}>
                  Tap the button below to pay directly via GPay, PhonePe, or Paytm.
                </Text>
              </View>
            )}

            {/* UPI ID Row */}
            <View style={styles.upiRow}>
              <Text style={styles.upiLabel}>UPI ID:</Text>
              <Text style={styles.upiValue} selectable numberOfLines={1}>
                {upiId}
              </Text>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Share or copy UPI ID"
                onPress={() => void handleShareUpi()}
                style={styles.shareBtn}
                activeOpacity={0.8}
              >
                <Ionicons name="share-outline" size={14} color={Colors.textSecondary} />
                <Text style={styles.shareBtnText}>
                  {mode === 'ta' ? 'பகிர்' : 'Share'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Primary Direct UPI Launch Button */}
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => void openUpiPayment(upiId, payeeName)}
              activeOpacity={0.86}
              style={styles.payBtn}
            >
              <Ionicons name="phone-portrait-outline" size={18} color="#FFFFFF" />
              <Text style={styles.payBtnText} numberOfLines={2}>
                {mode === 'en' ? en('payWithUpiApp') : ta('payWithUpiApp')}
              </Text>
              <Ionicons name="open-outline" size={15} color="rgba(255,255,255,0.9)" />
            </TouchableOpacity>

            {/* UPI App Badges matching PWA */}
            <View style={styles.badgesRow}>
              <View style={[styles.badge, styles.badgeGpay]}>
                <Text style={styles.badgeGpayText}>
                  <Text style={styles.gBlue}>G</Text> Pay
                </Text>
              </View>
              <View style={[styles.badge, styles.badgePhonePe]}>
                <Text style={styles.badgePhonePeText}>PhonePe</Text>
              </View>
              <View style={[styles.badge, styles.badgePaytm]}>
                <Text style={styles.paytmDark}>
                  Pay<Text style={styles.paytmCyan}>tm</Text>
                </Text>
              </View>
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
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: Colors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadow.card,
  },
  header: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    overflow: 'hidden',
  },
  headerAccent: {
    position: 'absolute',
    right: -30,
    top: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Colors.violet,
    opacity: 0.45,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  headerIconBox: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleBlock: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  headerSub: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#E0E7FF',
    marginTop: 1,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.md + 2,
  },
  qrFrame: {
    width: 212,
    height: 212,
    borderRadius: Radius.lg,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: '#FFFFFF',
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrImage: {
    width: '100%',
    height: '100%',
  },
  qrFallback: {
    width: '100%',
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  qrFallbackIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
  },
  qrFallbackTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
    marginTop: 2,
  },
  qrFallbackSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 17,
  },
  upiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    maxWidth: '100%',
  },
  upiLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
  },
  upiValue: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: '800',
    color: Colors.text,
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  shareBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  payBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: Radius.lg,
    backgroundColor: Colors.emerald,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    ...Shadow.subtle,
  },
  payBtnText: {
    flexShrink: 1,
    fontSize: 13.5,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  badgeGpay: {
    backgroundColor: Colors.background,
    borderColor: Colors.border,
  },
  badgeGpayText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.textSecondary,
  },
  gBlue: {
    color: '#4285F4',
    fontWeight: '900',
  },
  badgePhonePe: {
    backgroundColor: 'rgba(95, 37, 159, 0.08)',
    borderColor: 'rgba(95, 37, 159, 0.2)',
  },
  badgePhonePeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#5F259F',
  },
  badgePaytm: {
    backgroundColor: 'rgba(0, 186, 242, 0.1)',
    borderColor: 'rgba(0, 186, 242, 0.25)',
  },
  paytmDark: {
    fontSize: 11,
    fontWeight: '900',
    color: '#002E6E',
  },
  paytmCyan: {
    color: '#00BAF2',
  },
});
