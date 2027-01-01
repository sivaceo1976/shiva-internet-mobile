import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants/config';
import { LanguageMode } from '../i18n/translations';
import {
  BulletinItem,
  CachedServicesPayload,
  RecentTrackEntry,
  ServiceItem,
  ShopSettings,
} from '../types/api';

export async function loadCachedServices(): Promise<CachedServicesPayload | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.servicesCache);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedServicesPayload;
    if (!Array.isArray(parsed.services) || typeof parsed.fetchedAt !== 'number') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function saveCachedServices(services: ServiceItem[]): Promise<void> {
  try {
    const payload: CachedServicesPayload = {
      services,
      fetchedAt: Date.now(),
    };
    await AsyncStorage.setItem(STORAGE_KEYS.servicesCache, JSON.stringify(payload));
  } catch {
    // Cache write failures should not disrupt the UI.
  }
}

export async function loadLanguageMode(): Promise<LanguageMode | null> {
  try {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.languageMode);
    if (value === 'both' || value === 'ta' || value === 'en') {
      return value;
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveLanguageMode(mode: LanguageMode): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.languageMode, mode);
  } catch {
    // Ignore storage write errors.
  }
}

export async function loadRecentTracks(): Promise<RecentTrackEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.recentTracks);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RecentTrackEntry[];
    return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
  } catch {
    return [];
  }
}

export async function saveRecentTrack(entry: RecentTrackEntry): Promise<RecentTrackEntry[]> {
  try {
    const existing = await loadRecentTracks();
    const filtered = existing.filter((item) => item.trackingId !== entry.trackingId);
    const updated = [entry, ...filtered].slice(0, 6);
    await AsyncStorage.setItem(STORAGE_KEYS.recentTracks, JSON.stringify(updated));
    return updated;
  } catch {
    return [entry];
  }
}

export async function loadCachedShopSettings(): Promise<ShopSettings | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.shopCache);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ShopSettings;
    if (!parsed?.shop_name) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function saveCachedShopSettings(settings: ShopSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.shopCache, JSON.stringify(settings));
  } catch {
    // Ignore storage write errors.
  }
}

export async function loadCachedBulletins(): Promise<BulletinItem[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.bulletinsCache);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as BulletinItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveCachedBulletins(bulletins: BulletinItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.bulletinsCache, JSON.stringify(bulletins));
  } catch {
    // Ignore storage write errors.
  }
}
