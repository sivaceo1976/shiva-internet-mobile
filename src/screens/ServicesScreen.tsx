import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader } from '../components/AppHeader';
import { ServiceDetailModal } from '../components/ServiceDetailModal';
import { SERVICES_CACHE_FRESH_MS } from '../constants/config';
import { Colors, Radius, Shadow, Spacing } from '../constants/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { RootTabParamList } from '../navigation/types';
import { fetchServices } from '../services/api';
import { loadCachedServices, saveCachedServices } from '../services/storage';
import { ServiceItem } from '../types/api';
import {
  buildShortCategoryLabel,
  formatInr,
  formatShortTime,
  openPhoneCall,
} from '../utils/format';

type NavProp = BottomTabNavigationProp<RootTabParamList, 'Services'>;

export function ServicesScreen() {
  const navigation = useNavigation<NavProp>();
  const { t, ta, en, mode } = useLanguage();

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('__ALL__');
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
      const msg =
        err instanceof Error ? err.message : 'Unable to reach server.';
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

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    services.forEach((s) => {
      const cat = s.category?.trim();
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        list.push(cat);
      }
    });
    return list;
  }, [services]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((service) => {
      if (selectedCategory !== '__ALL__' && service.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        service.title.toLowerCase().includes(q) ||
        service.category.toLowerCase().includes(q) ||
        (service.short_description || '').toLowerCase().includes(q) ||
        (service.description || '').toLowerCase().includes(q) ||
        (service.slug || '').toLowerCase().includes(q)
      );
    });
  }, [services, selectedCategory, searchQuery]);

  const renderHeader = () => (
    <View style={styles.listHeader}>
      {/* Quick Action Cards */}
      <View style={styles.quickActionsRow}>
        <TouchableOpacity
          style={[styles.quickActionCard, styles.quickActionPrint]}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('QuickPrint')}
        >
          <View style={[styles.quickActionIcon, { backgroundColor: Colors.primary }]}>
            <Ionicons name="print-outline" size={20} color="#FFFFFF" />
          </View>
          <Text style={styles.quickActionTitle} numberOfLines={1}>
            {mode === 'en' ? en('quickActionPrint') : ta('quickActionPrint')}
          </Text>
          {mode === 'both' && (
            <Text style={styles.quickActionSub} numberOfLines={1}>
              {en('quickActionPrint')}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickActionCard, styles.quickActionTrack]}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Track')}
        >
          <View style={[styles.quickActionIcon, { backgroundColor: Colors.success }]}>
            <Ionicons name="search-outline" size={20} color="#FFFFFF" />
          </View>
          <Text style={styles.quickActionTitle} numberOfLines={1}>
            {mode === 'en' ? en('quickActionTrack') : ta('quickActionTrack')}
          </Text>
          {mode === 'both' && (
            <Text style={styles.quickActionSub} numberOfLines={1}>
              {en('quickActionTrack')}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickActionCard, styles.quickActionCall]}
          activeOpacity={0.85}
          onPress={() => void openPhoneCall()}
        >
          <View style={[styles.quickActionIcon, { backgroundColor: Colors.headerBg }]}>
            <Ionicons name="call-outline" size={19} color="#FFFFFF" />
          </View>
          <Text style={styles.quickActionTitle} numberOfLines={1}>
            {mode === 'en' ? en('quickActionCall') : ta('quickActionCall')}
          </Text>
          {mode === 'both' && (
            <Text style={styles.quickActionSub} numberOfLines={1}>
              {en('quickActionCall')}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Search bar */}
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
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color={Colors.textSubtle} />
          </TouchableOpacity>
        )}
      </View>

      {/* Category chips */}
      {categories.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          <TouchableOpacity
            onPress={() => setSelectedCategory('__ALL__')}
            style={[
              styles.chip,
              selectedCategory === '__ALL__' && styles.chipActive,
            ]}
          >
            <Text
              style={[
                styles.chipText,
                selectedCategory === '__ALL__' && styles.chipTextActive,
              ]}
            >
              {t('allCategories')} ({services.length})
            </Text>
          </TouchableOpacity>
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                  numberOfLines={1}
                >
                  {buildShortCategoryLabel(cat)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {/* Offline / cache status bar */}
      {isOfflineCached ? (
        <View style={styles.offlineBanner}>
          <Ionicons name="cloud-offline-outline" size={16} color={Colors.warningDark} />
          <Text style={styles.offlineText}>{t('offlineCachedBanner')}</Text>
        </View>
      ) : lastUpdated ? (
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>
            {filteredServices.length} / {services.length} services
          </Text>
          <Text style={styles.metaText}>
            {t('updatedAtPrefix')} {formatShortTime(lastUpdated)}
          </Text>
        </View>
      ) : null}
    </View>
  );

  const renderServiceCard = ({ item }: { item: ServiceItem }) => {
    const docCount = item.documents?.length ?? 0;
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

        <Text style={styles.cardTitle} numberOfLines={2}>
          {item.title}
        </Text>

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
        subtitle={t('appTagline')}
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
      ) : (
        <FlatList
          data={filteredServices}
          keyExtractor={(item) => item.id}
          renderItem={renderServiceCard}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="search-outline" size={38} color={Colors.textSubtle} />
              <Text style={styles.emptyText}>{t('noServicesFound')}</Text>
              <TouchableOpacity
                style={styles.clearBtn}
                onPress={() => {
                  setSearchQuery('');
                  setSelectedCategory('__ALL__');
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
    paddingBottom: Spacing.sm,
    gap: Spacing.md,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.subtle,
  },
  quickActionPrint: {
    borderColor: Colors.primaryBorder,
    backgroundColor: '#F5F7FF',
  },
  quickActionTrack: {
    borderColor: Colors.successBorder,
    backgroundColor: '#F2FCF7',
  },
  quickActionCall: {
    borderColor: Colors.border,
  },
  quickActionIcon: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  quickActionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.text,
    textAlign: 'center',
  },
  quickActionSub: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textMuted,
    marginTop: 1,
    textAlign: 'center',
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
  chipsRow: {
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    maxWidth: 220,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: '#FFFFFF',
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
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  metaText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.textMuted,
  },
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
