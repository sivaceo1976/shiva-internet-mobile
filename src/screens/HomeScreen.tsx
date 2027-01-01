import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { QuickPayModal } from '../components/QuickPayModal';
import { SERVICES_CACHE_FRESH_MS, SHOP_INFO } from '../constants/config';
import { Colors, Radius, Shadow, Spacing } from '../constants/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { LanguageMode } from '../i18n/translations';
import { RootTabParamList } from '../navigation/types';
import { fetchBulletins, fetchServices, fetchShopSettings } from '../services/api';
import {
  loadCachedBulletins,
  loadCachedServices,
  loadCachedShopSettings,
  saveCachedBulletins,
  saveCachedServices,
  saveCachedShopSettings,
} from '../services/storage';
import { BulletinItem, ShopSettings } from '../types/api';
import {
  openExternalUrl,
  openPhoneCall,
  openWhatsApp,
} from '../utils/format';

type NavProp = BottomTabNavigationProp<RootTabParamList, 'Home'>;

const MODE_LABELS: Record<LanguageMode, string> = {
  both: 'த + EN',
  ta: 'தமிழ்',
  en: 'EN',
};

function getBulletinBadgeStyle(category: string) {
  const c = category.toLowerCase();
  if (c.includes('exam')) {
    return { bg: Colors.roseBg, text: Colors.roseText, border: Colors.roseBorder };
  }
  if (c.includes('scheme') || c.includes('govt')) {
    return { bg: Colors.successBg, text: Colors.successDark, border: Colors.successBorder };
  }
  return { bg: Colors.primaryLight, text: Colors.indigoText, border: Colors.primaryBorder };
}

export function HomeScreen() {
  const navigation = useNavigation<NavProp>();
  const isFocused = useIsFocused();
  const insets = useSafeAreaInsets();
  const { mode, cycleMode, ta, en } = useLanguage();

  const [servicesCount, setServicesCount] = useState(0);
  const [bulletins, setBulletins] = useState<BulletinItem[]>([]);
  const [shop, setShop] = useState<ShopSettings | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [payModalOpen, setPayModalOpen] = useState(false);

  const refreshAll = useCallback(async (isPull: boolean) => {
    if (isPull) {
      setRefreshing(true);
    }

    const [servicesResult, shopResult, bulletinsResult] = await Promise.allSettled([
      fetchServices(),
      fetchShopSettings(),
      fetchBulletins(),
    ]);

    if (servicesResult.status === 'fulfilled') {
      setServicesCount(servicesResult.value.length);
      void saveCachedServices(servicesResult.value);
    }

    if (shopResult.status === 'fulfilled') {
      setShop(shopResult.value);
      void saveCachedShopSettings(shopResult.value);
    }

    if (bulletinsResult.status === 'fulfilled') {
      setBulletins(bulletinsResult.value);
      void saveCachedBulletins(bulletinsResult.value);
    }

    setRefreshing(false);
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const [cachedServices, cachedShop, cachedBulletins] = await Promise.all([
        loadCachedServices(),
        loadCachedShopSettings(),
        loadCachedBulletins(),
      ]);

      if (!active) return;

      if (cachedShop) {
        setShop(cachedShop);
      }
      if (cachedBulletins.length > 0) {
        setBulletins(cachedBulletins);
      }
      if (cachedServices && cachedServices.services.length > 0) {
        setServicesCount(cachedServices.services.length);

        const isFresh = Date.now() - cachedServices.fetchedAt < SERVICES_CACHE_FRESH_MS;
        if (!isFresh) {
          void refreshAll(false);
        }
      } else {
        await refreshAll(false);
      }
    }

    void bootstrap();
    return () => {
      active = false;
    };
  }, [refreshAll]);

  const shopName = shop?.shop_name || SHOP_INFO.name;
  const phone = shop?.phone || SHOP_INFO.phone;
  const whatsapp = shop?.whatsapp || SHOP_INFO.whatsappNumber;
  const address = shop?.address
    ? `${shop.address}${shop.landmark ? ` (${shop.landmark})` : ''}${shop.city_state ? `, ${shop.city_state}` : ''}`
    : SHOP_INFO.address;
  const workingHours = shop?.working_hours || SHOP_INFO.workingHours;

  const activeBulletins = bulletins.slice(0, 3);

  const handleWhatsApp = () => {
    void openWhatsApp(
      `Hello ${shopName}, I need assistance with an online service.`,
      whatsapp,
    );
  };

  return (
    <View style={styles.screen}>
      {isFocused && <StatusBar style="dark" />}

      {/* Compact Sticky Top Header matching PWA SiteHeader.tsx */}
      <View
        style={[
          styles.topHeader,
          { paddingTop: Math.max(insets.top, Spacing.sm) + 6 },
        ]}
      >
        <View style={styles.headerBrandRow}>
          <Image
            source={require('../../assets/icon.png')}
            style={styles.headerLogo}
            resizeMode="contain"
            accessibilityLabel={`${shopName} logo`}
          />
          <View style={styles.headerTitleCol}>
            <Text style={styles.headerShopName} numberOfLines={1}>
              {shopName.toUpperCase()}
            </Text>
            <Text style={styles.headerShopTa} numberOfLines={1}>
              {SHOP_INFO.nameTa}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Switch language mode"
          onPress={cycleMode}
          activeOpacity={0.8}
          style={styles.langPill}
        >
          <Ionicons name="language-outline" size={14} color={Colors.indigoText} />
          <Text style={styles.langPillText}>{MODE_LABELS[mode]}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void refreshAll(true)}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
      >
        {/* 1. Centered Dark Navy Hero Card matching PWA MobileHomeView.tsx */}
        <View style={styles.heroCard}>
          <View style={styles.heroGlowTop} pointerEvents="none" />
          <View style={styles.heroGlowBottom} pointerEvents="none" />

          <Image
            source={require('../../assets/icon.png')}
            style={styles.heroLogo}
            resizeMode="contain"
            accessibilityLabel={`${shopName} emblem`}
          />

          <Text style={styles.heroTitle}>{shopName.toUpperCase()}</Text>
          <Text style={styles.heroTitleTa}>{SHOP_INFO.nameTa}</Text>
          <Text style={styles.heroSubTa}>{SHOP_INFO.nameTaSub}</Text>

          {/* Two Clear Primary Hero CTA Buttons */}
          <View style={styles.heroActions}>
            {/* Orange CTA: ஆன்லைன் சர்வீசஸ் / Apply Online */}
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.88}
              onPress={() => navigation.navigate('Services')}
              style={styles.heroBtnOrange}
            >
              <View style={styles.heroBtnLeft}>
                <View style={styles.heroBtnIconBox}>
                  <Ionicons name="grid" size={19} color="#FFFFFF" />
                </View>
                <View style={styles.heroBtnTextCol}>
                  <Text style={styles.heroBtnTitle} numberOfLines={1}>
                    {mode === 'en' ? en('heroOnlineServicesTa') : ta('heroOnlineServicesTa')}
                  </Text>
                  <Text style={styles.heroBtnSubOrange} numberOfLines={1}>
                    {mode === 'ta' ? `${servicesCount > 0 ? `${servicesCount}+ சேவைகள்` : 'இ-சேவை & பான்'}` : mode === 'en' ? en('heroOnlineServicesSub') : ta('heroOnlineServicesSub')}
                  </Text>
                </View>
              </View>
              <View style={styles.heroBtnArrowCircle}>
                <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
              </View>
            </TouchableOpacity>

            {/* Emerald CTA: ஆவணம் மட்டும் அனுப்ப / Quick Document Print */}
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.88}
              onPress={() => navigation.navigate('QuickPrint')}
              style={styles.heroBtnEmerald}
            >
              <View style={styles.heroBtnGlowTeal} pointerEvents="none" />
              <View style={styles.heroBtnLeft}>
                <View style={styles.heroBtnIconBox}>
                  <Ionicons name="cloud-upload" size={20} color="#FFFFFF" />
                </View>
                <View style={styles.heroBtnTextCol}>
                  <Text style={styles.heroBtnTitle} numberOfLines={1}>
                    {mode === 'en' ? en('heroQuickUploadTa') : ta('heroQuickUploadTa')}
                  </Text>
                  <Text style={styles.heroBtnSubEmerald} numberOfLines={1}>
                    {mode === 'en' ? en('heroQuickUploadSub') : 'Quick Print / Upload'}
                  </Text>
                </View>
              </View>
              <View style={styles.heroBtnArrowCircle}>
                <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
          </View>

          {/* Compact Split Pills Row matching PWA hero footer */}
          <View style={styles.heroSplitRow}>
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.82}
              onPress={() => navigation.navigate('Track')}
              style={styles.heroPill}
            >
              <Ionicons name="search" size={13} color="#FED7AA" />
              <Text style={styles.heroPillTextOrange} numberOfLines={1}>
                {mode === 'en' ? en('heroTrackPill') : ta('heroTrackPill')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.82}
              onPress={() => void openExternalUrl(SHOP_INFO.travelsUrl)}
              style={styles.heroPill}
            >
              <Ionicons name="car" size={14} color="#A7F3D0" />
              <Text style={styles.heroPillTextGreen} numberOfLines={1}>
                {mode === 'en' ? en('heroTravelsPill') : ta('heroTravelsPill')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 2. Highlighted 2-Column Shortcut Cards (Passport Photo & Travel Booking) */}
        <View style={styles.shortcutGrid}>
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.88}
            onPress={() => void openExternalUrl(SHOP_INFO.passportPhotoUrl)}
            style={styles.shortcutCardBlue}
          >
            <View style={styles.shortcutGlowSky} pointerEvents="none" />
            <View style={styles.shortcutTopRow}>
              <View style={styles.shortcutIconBox}>
                <Ionicons name="camera" size={18} color="#FFFFFF" />
              </View>
              <Ionicons name="arrow-forward" size={15} color="rgba(255,255,255,0.88)" />
            </View>
            <View>
              <Text style={styles.shortcutTitle} numberOfLines={2}>
                {mode === 'en' ? en('shortcutPhotoTitle') : ta('shortcutPhotoTitle')}
              </Text>
              <Text style={styles.shortcutSubBlue} numberOfLines={1}>
                {mode === 'en' ? en('shortcutPhotoSub') : 'Photo & Print'}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.88}
            onPress={() => void openExternalUrl(SHOP_INFO.travelsUrl)}
            style={styles.shortcutCardGreen}
          >
            <View style={styles.shortcutGlowTeal} pointerEvents="none" />
            <View style={styles.shortcutTopRow}>
              <View style={styles.shortcutIconBox}>
                <Ionicons name="car" size={18} color="#FFFFFF" />
              </View>
              <Ionicons name="arrow-forward" size={15} color="rgba(255,255,255,0.88)" />
            </View>
            <View>
              <Text style={styles.shortcutTitle} numberOfLines={2}>
                {mode === 'en' ? en('shortcutTravelsTitle') : ta('shortcutTravelsTitle')}
              </Text>
              <Text style={styles.shortcutSubGreen} numberOfLines={1}>
                {mode === 'en' ? en('shortcutTravelsSub') : 'Travels Booking'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* 3. Full-Width Pay Now (UPI / QR) Button matching PWA */}
        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.88}
          onPress={() => setPayModalOpen(true)}
          style={styles.payNowCard}
        >
          <View style={styles.payNowGlow} pointerEvents="none" />
          <View style={styles.heroBtnLeft}>
            <View style={styles.payNowIconBox}>
              <Ionicons name="qr-code-outline" size={21} color="#FFFFFF" />
            </View>
            <View style={styles.heroBtnTextCol}>
              <Text style={styles.payNowTitle} numberOfLines={1}>
                {mode === 'en' ? en('payNowTitle') : ta('payNowTitle')}
              </Text>
              <Text style={styles.payNowSub} numberOfLines={1}>
                {mode === 'en' ? en('payNowSub') : ta('payNowSub')}
              </Text>
            </View>
          </View>
          <View style={styles.heroBtnArrowCircle}>
            <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
          </View>
        </TouchableOpacity>

        {/* 4. Bilingual Quick Help Card matching PWA MobileHomeView.tsx */}
        <View style={styles.helpCard}>
          <Text style={styles.helpHeading}>
            {mode === 'ta' ? (
              <Text style={styles.helpHeadingTa}>{ta('needHelpHeading')}</Text>
            ) : mode === 'en' ? (
              en('needHelpHeading')
            ) : (
              <>
                Need Help? / <Text style={styles.helpHeadingTa}>உதவி தேவையா?</Text>
              </>
            )}
          </Text>

          <View style={styles.helpButtonsRow}>
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.84}
              onPress={() => void openPhoneCall(phone)}
              style={styles.helpCallBtn}
            >
              <Ionicons name="call" size={16} color={Colors.primary} />
              <Text style={styles.helpCallText} numberOfLines={1}>
                {mode === 'en' ? 'Call' : mode === 'ta' ? 'அழைக்க' : 'Call / அழைக்க'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.84}
              onPress={handleWhatsApp}
              style={styles.helpWhatsappBtn}
            >
              <Ionicons name="logo-whatsapp" size={17} color="#FFFFFF" />
              <Text style={styles.helpWhatsappText} numberOfLines={1}>
                WhatsApp
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 5. Live Notices / Bulletins (from PWA BulletinBoard.tsx, shown when active) */}
        {activeBulletins.length > 0 && (
          <View style={styles.bulletinWrap}>
            <View style={styles.bulletinTickerBar}>
              <View style={styles.liveBadge}>
                <Ionicons name="notifications" size={11} color="#0F172A" />
                <Text style={styles.liveBadgeText}>
                  {mode === 'ta' ? 'அறிவிப்பு' : 'LIVE NOTICES'}
                </Text>
              </View>
              <Text style={styles.tickerText} numberOfLines={1}>
                {activeBulletins[0].title}
              </Text>
            </View>

            <View style={styles.bulletinList}>
              {activeBulletins.map((item) => {
                const badge = getBulletinBadgeStyle(item.category || '');
                return (
                  <View
                    key={item.id}
                    style={[
                      styles.bulletinCard,
                      item.is_pinned && styles.bulletinCardPinned,
                    ]}
                  >
                    <View style={styles.bulletinMetaRow}>
                      <View
                        style={[
                          styles.bulletinCategoryBadge,
                          { backgroundColor: badge.bg, borderColor: badge.border },
                        ]}
                      >
                        <Text style={[styles.bulletinCategoryText, { color: badge.text }]}>
                          {item.category || 'Update'}
                        </Text>
                      </View>
                      {item.is_pinned && (
                        <View style={styles.pinnedRow}>
                          <Ionicons name="pin" size={12} color={Colors.warningDark} />
                          <Text style={styles.pinnedText}>Pinned</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.bulletinTitle}>{item.title}</Text>
                    <Text style={styles.bulletinMessage} numberOfLines={3}>
                      {item.message}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* 6. Compact Center Info Footer Card matching PWA */}
        <View style={styles.centerInfoCard}>
          <View style={styles.centerInfoHeader}>
            <View>
              <Text style={styles.centerInfoKicker}>CENTER INFORMATION</Text>
              <Text style={styles.centerInfoTitle}>Walk-In &amp; Online Desk</Text>
            </View>
            <View style={styles.openBadge}>
              <Text style={styles.openBadgeText}>
                {mode === 'ta' ? ta('openToday') : en('openToday')}
              </Text>
            </View>
          </View>

          <View style={styles.centerInfoRow}>
            <Ionicons
              name="location-outline"
              size={16}
              color={Colors.primary}
              style={styles.centerInfoIcon}
            />
            <Text style={styles.centerInfoText}>{address}</Text>
          </View>

          <View style={styles.centerInfoRow}>
            <Ionicons
              name="time-outline"
              size={16}
              color={Colors.primary}
              style={styles.centerInfoIcon}
            />
            <Text style={styles.centerInfoText}>{workingHours}</Text>
          </View>

          <View style={styles.centerInfoFooter}>
            <Ionicons name="shield-checkmark" size={14} color={Colors.emerald} />
            <Text style={styles.centerInfoSince}>
              {mode === 'en' ? en('trustedSince') : ta('trustedSince')}
            </Text>
          </View>
        </View>
      </ScrollView>

      <QuickPayModal
        visible={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        shop={shop}
        onShopUpdated={setShop}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topHeader: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    ...Shadow.subtle,
  },
  headerBrandRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  headerLogo: {
    width: 38,
    height: 38,
    borderRadius: 10,
  },
  headerTitleCol: {
    flex: 1,
  },
  headerShopName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: -0.2,
  },
  headerShopTa: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.indigoText,
    marginTop: 1,
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  langPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: Colors.indigoText,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md + 2,
    paddingBottom: Spacing.xxl + 12,
    gap: Spacing.md + 2,
  },

  /* Hero Card */
  heroCard: {
    backgroundColor: Colors.heroBg,
    borderRadius: 24,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg + 2,
    alignItems: 'center',
    overflow: 'hidden',
    ...Shadow.card,
  },
  heroGlowTop: {
    position: 'absolute',
    top: -48,
    left: -36,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: Colors.sky,
    opacity: 0.14,
  },
  heroGlowBottom: {
    position: 'absolute',
    bottom: -56,
    right: -40,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: Colors.primary,
    opacity: 0.18,
  },
  heroLogo: {
    width: 96,
    height: 96,
  },
  heroTitle: {
    marginTop: Spacing.sm,
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  heroTitleTa: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: '700',
    color: Colors.heroAccentSky,
    textAlign: 'center',
  },
  heroSubTa: {
    marginTop: 1,
    fontSize: 11.5,
    fontWeight: '600',
    color: '#CBD5E1',
    textAlign: 'center',
  },
  heroActions: {
    width: '100%',
    marginTop: Spacing.md + 2,
    gap: Spacing.sm + 2,
  },
  heroBtnOrange: {
    width: '100%',
    minHeight: 56,
    borderRadius: 16,
    backgroundColor: Colors.orange,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.sm + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    ...Shadow.subtle,
  },
  heroBtnEmerald: {
    width: '100%',
    minHeight: 56,
    borderRadius: 16,
    backgroundColor: Colors.emerald,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.sm + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    overflow: 'hidden',
    ...Shadow.subtle,
  },
  heroBtnGlowTeal: {
    position: 'absolute',
    right: -24,
    top: -24,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: Colors.teal,
    opacity: 0.55,
  },
  heroBtnLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  heroBtnIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBtnTextCol: {
    flex: 1,
  },
  heroBtnTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  heroBtnSubOrange: {
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.orangeSub,
    marginTop: 1,
  },
  heroBtnSubEmerald: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#D1FAE5',
    marginTop: 1,
  },
  heroBtnArrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroSplitRow: {
    width: '100%',
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    paddingTop: Spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.12)',
  },
  heroPill: {
    flex: 1,
    minHeight: 38,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: Spacing.sm,
  },
  heroPillTextOrange: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FED7AA',
  },
  heroPillTextGreen: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#A7F3D0',
  },

  /* Shortcut 2-Column Cards */
  shortcutGrid: {
    flexDirection: 'row',
    gap: Spacing.sm + 2,
  },
  shortcutCardBlue: {
    flex: 1,
    minHeight: 92,
    borderRadius: 16,
    backgroundColor: Colors.blue,
    padding: Spacing.md,
    justifyContent: 'space-between',
    gap: Spacing.sm,
    overflow: 'hidden',
    ...Shadow.subtle,
  },
  shortcutGlowSky: {
    position: 'absolute',
    right: -20,
    bottom: -24,
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.sky,
    opacity: 0.55,
  },
  shortcutCardGreen: {
    flex: 1,
    minHeight: 92,
    borderRadius: 16,
    backgroundColor: Colors.whatsapp,
    padding: Spacing.md,
    justifyContent: 'space-between',
    gap: Spacing.sm,
    overflow: 'hidden',
    ...Shadow.subtle,
  },
  shortcutGlowTeal: {
    position: 'absolute',
    right: -20,
    bottom: -24,
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.teal,
    opacity: 0.55,
  },
  shortcutTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  shortcutIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 17,
  },
  shortcutSubBlue: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#DBEAFE',
    marginTop: 2,
  },
  shortcutSubGreen: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#D1FAE5',
    marginTop: 2,
  },

  /* Pay Now Banner */
  payNowCard: {
    width: '100%',
    minHeight: 58,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.sm + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    overflow: 'hidden',
    ...Shadow.floating,
  },
  payNowGlow: {
    position: 'absolute',
    right: -30,
    top: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: Colors.violet,
    opacity: 0.5,
  },
  payNowIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  payNowTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  payNowSub: {
    fontSize: 11,
    fontWeight: '600',
    color: '#E0E7FF',
    marginTop: 1,
  },

  /* Quick Help Card */
  helpCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md + 2,
    gap: Spacing.sm + 2,
    ...Shadow.subtle,
  },
  helpHeading: {
    fontSize: 12.5,
    fontWeight: '800',
    color: Colors.text,
    textAlign: 'center',
  },
  helpHeadingTa: {
    color: Colors.indigoText,
  },
  helpButtonsRow: {
    flexDirection: 'row',
    gap: Spacing.sm + 2,
  },
  helpCallBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceAlt,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: Spacing.sm,
  },
  helpCallText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: Colors.text,
  },
  helpWhatsappBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: Radius.md,
    backgroundColor: Colors.whatsapp,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: Spacing.sm,
    ...Shadow.subtle,
  },
  helpWhatsappText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  /* Bulletins */
  bulletinWrap: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    ...Shadow.subtle,
  },
  bulletinTickerBar: {
    backgroundColor: Colors.indigoDeep,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.amberBright,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  liveBadgeText: {
    fontSize: 9.5,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: 0.4,
  },
  tickerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#E0E7FF',
  },
  bulletinList: {
    padding: Spacing.md,
    gap: Spacing.sm + 2,
  },
  bulletinCard: {
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: 4,
  },
  bulletinCardPinned: {
    backgroundColor: Colors.warningBg,
    borderColor: Colors.warningBorder,
  },
  bulletinMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginBottom: 2,
  },
  bulletinCategoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  bulletinCategoryText: {
    fontSize: 10,
    fontWeight: '800',
  },
  pinnedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  pinnedText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: Colors.warningDark,
  },
  bulletinTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: Colors.text,
    lineHeight: 19,
  },
  bulletinMessage: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
  },

  /* Center Info Footer Card */
  centerInfoCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm + 2,
    ...Shadow.subtle,
  },
  centerInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceAlt,
  },
  centerInfoKicker: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: Colors.primary,
  },
  centerInfoTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
    marginTop: 1,
  },
  openBadge: {
    backgroundColor: Colors.successBg,
    borderWidth: 1,
    borderColor: Colors.successBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  openBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: Colors.successDark,
  },
  centerInfoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  centerInfoIcon: {
    marginTop: 1,
  },
  centerInfoText: {
    flex: 1,
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
  },
  centerInfoFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceAlt,
  },
  centerInfoSince: {
    fontSize: 11.5,
    fontWeight: '700',
    color: Colors.textMuted,
  },
});
