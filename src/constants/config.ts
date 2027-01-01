/**
 * Using the canonical `www.` host avoids HTTP 308 Permanent Redirects from
 * `https://shivainternet.com/api/*` -> `https://www.shivainternet.com/api/*`,
 * which can break multipart POST uploads on Android OkHttp / fetch.
 */
export const API_BASE_URL = 'https://www.shivainternet.com/api';

export const API_ENDPOINTS = {
  services: `${API_BASE_URL}/services`,
  shop: `${API_BASE_URL}/shop`,
  bulletins: `${API_BASE_URL}/bulletins`,
  printDrop: `${API_BASE_URL}/print-drop`,
  trackOrder: `${API_BASE_URL}/applications/track`,
  trackDownload: (token: string) =>
    `${API_BASE_URL}/applications/track/download?token=${encodeURIComponent(token)}`,
} as const;

export const SHOP_INFO = {
  name: 'Shiva Internet Center',
  shortName: 'Shiva Internet',
  nameTa: 'சிவா இன்டர்நெட் சென்டர்',
  nameTaSub: 'இ-சேவை மையம்',
  since: '2005',
  phone: '7373494332',
  whatsappNumber: '917373494332',
  email: 'shivainternet2005@gmail.com',
  address:
    'Opposite to State Bank (SBI) & Aavin Parlour, Royakottai Road, Marandahalli, Palacode Tk, Dharmapuri Dt - 636806',
  workingHours: 'Mon–Sat: 9:00 AM – 8:00 PM',
  upiId: '7373494332@upi',
  upiPayeeName: 'Shiva Internet Center',
  websiteUrl: 'https://www.shivainternet.com',
  passportPhotoUrl: 'https://www.shivainternet.com/passport-photo',
  travelsUrl: 'https://www.shivainternet.com/travels',
} as const;

export const PRINT_LIMITS = {
  maxFiles: 5,
  maxFileSizeMb: 15,
  maxFileSizeBytes: 15 * 1024 * 1024,
  allowedExtensions: ['pdf', 'jpg', 'jpeg', 'png', 'webp'],
  allowedMimeTypes: [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
  ],
  maxCopies: 100,
} as const;

export const STORAGE_KEYS = {
  servicesCache: '@shiva_internet/services_cache_v1',
  shopCache: '@shiva_internet/shop_cache_v1',
  bulletinsCache: '@shiva_internet/bulletins_cache_v1',
  languageMode: '@shiva_internet/language_mode_v1',
  recentTracks: '@shiva_internet/recent_tracks_v1',
} as const;

/** Cache considered fresh for 15 minutes; stale cache still displays immediately while refreshing. */
export const SERVICES_CACHE_FRESH_MS = 15 * 60 * 1000;
