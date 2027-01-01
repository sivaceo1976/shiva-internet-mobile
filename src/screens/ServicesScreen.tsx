import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader } from '../components/AppHeader';
import { ServiceDetailModal } from '../components/ServiceDetailModal';
import { SERVICES_CACHE_FRESH_MS } from '../constants/config';
import { Colors, Radius, Shadow, Spacing } from '../constants/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { fetchServices } from '../services/api';
import { loadCachedServices, saveCachedServices } from '../services/storage';
import { ServiceItem } from '../types/api';
import {
  formatInr,
  formatShortTime,
  splitBilingualLabel,
} from '../utils/format';

interface CategoryGroup {
  rawName: string;
  count: number;
  icon: keyof typeof Ionicons.glyphMap;
  accentBg: string;
  accentColor: string;
  accentBorder: string;
}

const CATEGORY_THEMES: Array<{
  bg: string;
  color: string;
  border: string;
}> = [
  { bg: Colors.orangeLight, color: Colors.orange, border: Colors.orangeBorder },
  { bg: Colors.primaryLight, color: Colors.indigoText, border: Colors.primaryBorder },
  { bg: Colors.successBg, color: Colors.emerald, border: Colors.successBorder },
  { bg: Colors.infoBg, color: Colors.blue, border: Colors.infoBorder },
  { bg: Colors.warningBg, color: Colors.warningDark, border: Colors.warningBorder },
  { bg: Colors.roseBg, color: Colors.roseText, border: Colors.roseBorder },
];

function getCategoryIcon(category: string): keyof typeof Ionicons.glyphMap {
  const key = category.toLowerCase();
  if (key.includes('revenue') || key.includes('certif') || key.includes('sevai')) {
    return 'document-text-outline';
  }
  if (
    key.includes('identity') ||
    key.includes('card') ||
    key.includes('pan') ||
    key.includes('ration') ||
    key.includes('aadhaar')
  ) {
    return 'card-outline';
  }
  if (key.includes('passport') || key.includes('travel') || key.includes('visa')) {
    return 'airplane-outline';
  }
  if (
    key.includes('exam') ||
    key.includes('scholar') ||
    key.includes('educat') ||
    key.includes('student')
  ) {
    return 'school-outline';
  }
  if (
    key.includes('bill') ||
    key.includes('utility') ||
    key.includes('tax') ||
    key.includes('payment')
  ) {
    return 'receipt-outline';
  }
  if (key.includes('health') || key.includes('insur') || key.includes('welfare')) {
    return 'shield-checkmark-outline';
  }
  if (
    key.includes('business') ||
    key.includes('license') ||
    key.includes('msme') ||
    key.includes('regis')
  ) {
    return 'briefcase-outline';
  }
  if (key.includes('epfo') || key.includes('pf')) {
    return 'wallet-outline';
  }
  return 'folder-open-outline';
}

export function ServicesScreen() {
  const { t, ta, en, mode } = useLanguage();

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isOfflineCached, setIsOfflineCached] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  const loadFromNetwork = useCallback(async (isPullRefresh: boolean) => {
    if (isPullRefresh) {
      setRefreshing(true);
    }
    try {
      const fresh = await fetchServices();
      setServices(fresh);
      setIsOfflineCached(false);
      setError(null);
      setLastUpdated(Date.now());
      void saveCachedServices(fresh);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach server.';
      setServices((prev) => {
        if (prev.length > 0) {
          setIsOfflineCached(true);
          setError(null);
        } else {
          setError(msg);
        }
        return prev;
      });
    } finally {
      setRefreshing(false);
      setLoadingInitial(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const cached = await loadCachedServices();
      if (!active) return;

      if (cached && cached.services.length > 0) {
        setServices(cached.services);
        setLastUpdated(cached.fetchedAt);
        setLoadingInitial(false);

        const isFresh = Date.now() - cached.fetchedAt < SERVICES_CACHE_FRESH_MS;
        if (!isFresh) {
          void loadFromNetwork(false);
        }
      } else {
        await loadFromNetwork(false);
      }
    }

    void bootstrap();
    return () => {
      active = false;
    };
  }, [loadFromNetwork]);

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const isSearching = trimmedQuery.length > 0;
  const showingServices = isSearching || selectedCategory !== null;

  const categoryGroups = useMemo<CategoryGroup[]>(() => {
    const counts = new Map<string, number>();
    const order: string[] = [];

    services.forEach((service) => {
      const raw = service.category?.trim() || 'General';
      if (!counts.has(raw)) {
        counts.set(raw, 0);
        order.push(raw);
      }
      counts.set(raw, (counts.get(raw) ?? 0) + 1);
    });

    return order.map((rawName, idx) => {
      const theme = CATEGORY_THEMES[idx % CATEGORY_THEMES.length];
      return {
        rawName,
        count: counts.get(rawName) ?? 0,
        icon: getCategoryIcon(rawName),
        accentBg: theme.bg,
        accentColor: theme.color,
        accentBorder: theme.border,
      };
    });
  }, [services]);

  const filteredServices = useMemo(() => {
    if (isSearching) {
      // Search immediately across ALL categories.
      return services.filter(
        (service) =>
          service.title.toLowerCase().includes(trimmedQuery) ||
          service.category.toLowerCase().includes(trimmedQuery) ||
          (service.short_description || '').toLowerCase().includes(trimmedQuery) ||
          (service.description || '').toLowerCase().includes(trimmedQuery) ||
          (service.slug || '').toLowerCase().includes(trimmedQuery),
      );
    }

    if (selectedCategory !== null) {
      return services.filter(
        (service) => (service.category?.trim() || 'General') === selectedCategory,
      );
    }

    return [];
  }, [services, isSearching, trimmedQuery, selectedCategory]);

  const selectedCategoryPair = selectedCategory
    ? splitBilingualLabel(selectedCategory)
    : null;

  const renderSharedHeader = () => (
    <View style={styles.listHeader}>
      {/* Search Bar (always visible — searching shows matching services across all categories) */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={Colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder={t('searchServicesPlaceholder')}
          placeholderTextColor={Colors.textSubtle}
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t('clearSearch')}
            onPress={() => setSearchQuery('')}
          >
            <Ionicons name="close-circle" size={18} color={Colors.textSubtle} />
          </TouchableOpacity>
        )}
      </View>

      {/* Offline Banner */}
      {isOfflineCached && (
        <View style={styles.offlineBanner}>
          <Ionicons name="cloud-offline-outline" size={16} color={Colors.warningDark} />
          <Text style={styles.offlineText}>{t('offlineCachedBanner')}</Text>
        </View>
      )}

      {/* Categories view heading */}
      {!showingServices && (
        <View style={styles.viewTitleRow}>
          <View style={styles.viewTitleCol}>
            <Text style={styles.viewKicker}>
              {mode === 'ta' ? 'வகைகள்' : 'CATEGORIES'}
            </Text>
            <Text style={styles.viewTitle}>
              {mode === 'en'
                ? 'Choose a Category'
                : mode === 'ta'
                  ? 'சேவை வகையைத் தேர்ந்தெடுக்கவும்'
                  : 'சேவை வகைகள் / Categories'}
            </Text>
          </View>
          <View style={styles.countPill}>
            <Text style={styles.countPillText}>
              {categoryGroups.length}
            </Text>
          </View>
        </View>
      )}

      {/* Back to Categories header when inside a selected category */}
      {!isSearching && selectedCategory !== null && (
        <View style={styles.backHeaderWrap}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Back to Categories"
            onPress={() => setSelectedCategory(null)}
            activeOpacity={0.82}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={17} color={Colors.indigoText} />
            <Text style={styles.backBtnText}>
              {mode === 'en'
                ? 'Back to Categories'
                : mode === 'ta'
                  ? 'வகைகளுக்கு திரும்பு'
                  : 'வகைகளுக்கு திரும்பு / Back to Categories'}
            </Text>
          </TouchableOpacity>

          <View style={styles.selectedCatBanner}>
            <View style={styles.selectedCatTextCol}>
              {selectedCategoryPair?.ta ? (
                <>
                  <Text style={styles.selectedCatTitle}>{selectedCategoryPair.ta}</Text>
                  <Text style={styles.selectedCatSub}>{selectedCategoryPair.en}</Text>
                </>
              ) : (
                <Text style={styles.selectedCatTitle}>{selectedCategory}</Text>
              )}
            </View>
            <View style={styles.selectedCatCount}>
              <Text style={styles.selectedCatCountText}>
                {filteredServices.length}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Search result count bar */}
      {isSearching && (
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>
            {filteredServices.length}{' '}
            {filteredServices.length === 1 ? 'result' : 'results'} across all categories
          </Text>
          {selectedCategory !== null && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.metaAction}>{t('clearSearch')}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Updated timestamp when viewing categories */}
      {!showingServices && !isOfflineCached && lastUpdated && (
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>
            {services.length} {mode === 'ta' ? 'சேவைகள்' : 'services'}
          </Text>
          <Text style={styles.metaText}>
            {t('updatedAtPrefix')} {formatShortTime(lastUpdated)}
          </Text>
        </View>
      )}
    </View>
  );

  const renderCategoryCard = ({ item }: { item: CategoryGroup }) => {
    const labelPair = splitBilingualLabel(item.rawName);
    return (
      <TouchableOpacity
        accessibilityRole="button"
        activeOpacity={0.85}
        onPress={() => setSelectedCategory(item.rawName)}
        style={styles.categoryCard}
      >
        <View style={styles.categoryCardTop}>
          <View
            style={[
              styles.categoryIconBox,
              { backgroundColor: item.accentBg, borderColor: item.accentBorder },
            ]}
          >
            <Ionicons name={item.icon} size={22} color={item.accentColor} />
          </View>
          <View
            style={[
              styles.categoryCountBadge,
              { backgroundColor: item.accentBg, borderColor: item.accentBorder },
            ]}
          >
            <Text style={[styles.categoryCountText, { color: item.accentColor }]}>
              {item.count}
            </Text>
          </View>
        </View>

        <View style={styles.categoryTextBlock}>
          {labelPair.ta ? (
            <>
              <Text style={styles.categoryTitleTa} numberOfLines={2}>
                {labelPair.ta}
              </Text>
              <Text style={styles.categoryTitleEn} numberOfLines={2}>
                {labelPair.en}
              </Text>
            </>
          ) : (
            <Text style={styles.categoryTitleTa} numberOfLines={3}>
              {item.rawName}
            </Text>
          )}
        </View>

        <View style={styles.categoryFooter}>
          <Text style={styles.categoryFooterText}>
            {item.count}{' '}
            {mode === 'ta'
              ? 'சேவைகள்'
              : item.count === 1
                ? 'service'
                : 'services'}
          </Text>
          <Ionicons name="chevron-forward" size={15} color={Colors.textSubtle} />
        </View>
      </TouchableOpacity>
    );
  };

  const renderServiceCard = ({ item }: { item: ServiceItem }) => {
    const docCount = item.documents?.length ?? 0;
    const titlePair = splitBilingualLabel(item.title);
    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.86}
        onPress={() => setSelectedService(item)}
      >
        <View style={styles.cardTop}>
          <Text style={styles.cardCategory} numberOfLines={1}>
            {item.category}
          </Text>
          <View style={styles.feePill}>
            <Text style={styles.feeText}>{formatInr(item.fee_inr)}</Text>
          </View>
        </View>

        {titlePair.ta ? (
          <>
            <Text style={styles.cardTitle} numberOfLines={2}>
              {titlePair.ta}
            </Text>
            <Text style={styles.cardTitleEn} numberOfLines={1}>
              {titlePair.en}
            </Text>
          </>
        ) : (
          <Text style={styles.cardTitle} numberOfLines={2}>
            {item.title}
          </Text>
        )}

        {item.short_description ? (
          <Text style={styles.cardDesc} numberOfLines={2}>
            {item.short_description}
          </Text>
        ) : null}

        <View style={styles.cardFooter}>
          <View style={styles.cardMetaItem}>
            <Ionicons name="time-outline" size={14} color={Colors.textMuted} />
            <Text style={styles.cardMetaText} numberOfLines={1}>
              {item.processing_time || 'Standard'}
            </Text>
          </View>
          <View style={styles.cardMetaItem}>
            <Ionicons name="document-text-outline" size={14} color={Colors.primary} />
            <Text style={[styles.cardMetaText, { color: Colors.primaryDark, fontWeight: '700' }]}>
              {docCount} {mode === 'en' ? en('docsCountSuffix') : ta('docsCountSuffix')}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={Colors.textSubtle} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.screen}>
      <AppHeader
        title={t('appName')}
        subtitle={t('servicesHeaderSub')}
        showBrand
      />

      {loadingInitial ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>{t('loadingServices')}</Text>
        </View>
      ) : error && services.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="cloud-offline-outline" size={48} color={Colors.textSubtle} />
          <Text style={styles.errorTitle}>{t('servicesErrorTitle')}</Text>
          <Text style={styles.errorDetail}>{error}</Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => {
              setLoadingInitial(true);
              void loadFromNetwork(false);
            }}
          >
            <Ionicons name="refresh" size={16} color="#FFFFFF" />
            <Text style={styles.retryText}>{t('retry')}</Text>
          </TouchableOpacity>
        </View>
      ) : !showingServices ? (
        <FlatList
          key="categories-grid"
          data={categoryGroups}
          numColumns={2}
          keyExtractor={(item) => item.rawName}
          renderItem={renderCategoryCard}
          columnWrapperStyle={styles.categoryRow}
          ListHeaderComponent={renderSharedHeader}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="folder-open-outline" size={38} color={Colors.textSubtle} />
              <Text style={styles.emptyText}>{t('noServicesFound')}</Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void loadFromNetwork(true)}
              colors={[Colors.primary]}
              tintColor={Colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <FlatList
          key="services-list"
          data={filteredServices}
          keyExtractor={(item) => item.id}
          renderItem={renderServiceCard}
          ListHeaderComponent={renderSharedHeader}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="search-outline" size={38} color={Colors.textSubtle} />
              <Text style={styles.emptyText}>{t('noServicesFound')}</Text>
              <TouchableOpacity
                style={styles.clearBtn}
                onPress={() => {
                  setSearchQuery('');
                  setSelectedCategory(null);
                }}
              >
                <Text style={styles.clearBtnText}>{t('clearSearch')}</Text>
              </TouchableOpacity>
            </View>
          }
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void loadFromNetwork(true)}
              colors={[Colors.primary]}
              tintColor={Colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      <ServiceDetailModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl + 16,
  },
  listHeader: {
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
    gap: Spacing.md,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 46,
    ...Shadow.subtle,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    paddingVertical: 0,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.warningBg,
    borderWidth: 1,
    borderColor: Colors.warningBorder,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  offlineText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: Colors.warningDark,
  },
  viewTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    paddingHorizontal: 2,
  },
  viewTitleCol: {
    flex: 1,
  },
  viewKicker: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.7,
    color: Colors.orange,
  },
  viewTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.text,
    marginTop: 1,
  },
  countPill: {
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  countPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.indigoText,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  metaText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  metaAction: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },

  /* Category Grid */
  categoryRow: {
    gap: Spacing.sm + 2,
    marginBottom: Spacing.sm + 2,
  },
  categoryCard: {
    flex: 1,
    minHeight: 146,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md + 2,
    justifyContent: 'space-between',
    gap: Spacing.sm,
    ...Shadow.card,
  },
  categoryCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  categoryIconBox: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryCountBadge: {
    minWidth: 26,
    height: 24,
    paddingHorizontal: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryCountText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  categoryTextBlock: {
    flex: 1,
    justifyContent: 'center',
  },
  categoryTitleTa: {
    fontSize: 13.5,
    fontWeight: '800',
    color: Colors.text,
    lineHeight: 19,
  },
  categoryTitleEn: {
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.textSecondary,
    lineHeight: 16,
    marginTop: 2,
  },
  categoryFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.xs + 2,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceAlt,
  },
  categoryFooterText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
  },

  /* Selected Category Header */
  backHeaderWrap: {
    gap: Spacing.sm + 2,
  },
  backBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: Radius.full,
  },
  backBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: Colors.indigoText,
  },
  selectedCatBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.orangeBorder,
    borderLeftWidth: 4,
    borderLeftColor: Colors.orange,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.md,
    ...Shadow.subtle,
  },
  selectedCatTextCol: {
    flex: 1,
  },
  selectedCatTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: Colors.text,
  },
  selectedCatSub: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  selectedCatCount: {
    backgroundColor: Colors.orangeLight,
    borderWidth: 1,
    borderColor: Colors.orangeBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  selectedCatCountText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: Colors.orangeDark,
  },

  /* Service Cards */
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  cardCategory: {
    flex: 1,
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
  },
  feePill: {
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  feeText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  cardTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: Colors.text,
    lineHeight: 22,
  },
  cardTitleEn: {
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  cardDesc: {
    fontSize: 12.5,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginTop: 5,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
    paddingTop: Spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceAlt,
    gap: Spacing.sm,
  },
  cardMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
  },
  cardMetaText: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '600',
  },

  /* States */
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
    gap: Spacing.md,
  },
  loadingText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
    textAlign: 'center',
  },
  errorDetail: {
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    marginTop: Spacing.xs,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl * 2,
    gap: Spacing.md,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textMuted,
  },
  clearBtn: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primaryBorder,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.md,
  },
  clearBtnText: {
    color: Colors.primaryDark,
    fontWeight: '700',
    fontSize: 13,
  },
});
