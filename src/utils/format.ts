import { Alert, Linking } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { PRINT_LIMITS, SHOP_INFO } from '../constants/config';

export function formatInr(amount?: number | null): string {
  if (amount === undefined || amount === null || Number.isNaN(amount)) return '—';
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatBytes(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function formatTimestamp(iso?: string | number | null): string {
  if (!iso) return '—';
  const date = typeof iso === 'number' ? new Date(iso) : new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortTime(timestamp: number): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getFileExtension(filename: string): string {
  const parts = filename.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
}

export function inferMimeType(filename: string, provided?: string | null): string {
  if (provided && provided !== 'application/octet-stream' && provided !== '*/*') {
    if (provided === 'image/jpg') return 'image/jpeg';
    return provided;
  }
  const ext = getFileExtension(filename);
  switch (ext) {
    case 'pdf':
      return 'application/pdf';
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'jpg':
    case 'jpeg':
    default:
      return 'image/jpeg';
  }
}

export function isSupportedPrintFile(
  filename: string,
  mimeType?: string | null,
  sizeBytes?: number | null,
): { valid: boolean; reason?: 'type' | 'size' } {
  const ext = getFileExtension(filename);
  const normalizedMime = (mimeType || '').toLowerCase();
  const mimeOk =
    normalizedMime === 'application/pdf' ||
    normalizedMime.startsWith('image/jpeg') ||
    normalizedMime.startsWith('image/jpg') ||
    normalizedMime.startsWith('image/png') ||
    normalizedMime.startsWith('image/webp');
  const extOk = (PRINT_LIMITS.allowedExtensions as readonly string[]).includes(ext);

  if (!mimeOk && !extOk) {
    return { valid: false, reason: 'type' };
  }
  if (sizeBytes && sizeBytes > PRINT_LIMITS.maxFileSizeBytes) {
    return { valid: false, reason: 'size' };
  }
  return { valid: true };
}

export function sanitizeFileName(name: string | null | undefined, fallbackPrefix = 'file'): string {
  const trimmed = (name || '').trim();
  if (trimmed) return trimmed;
  return `${fallbackPrefix}-${Date.now()}.jpg`;
}

export function buildShortCategoryLabel(category: string): string {
  const cleaned = category.trim();
  if (!cleaned) return 'General';
  // Many categories are like "Ration Card Services-ரேஷன் கார்டு சேவைகள்" or "பான் கார்டு — PAN Card"
  if (cleaned.includes('—')) {
    const first = cleaned.split('—')[0].trim();
    if (first.length <= 28) return first;
  }
  if (cleaned.includes(' -')) {
    const first = cleaned.split(' -')[0].trim();
    if (first.length <= 28) return first;
  }
  return cleaned.length > 26 ? `${cleaned.slice(0, 24)}…` : cleaned;
}

export async function openWhatsApp(message: string, whatsappNumber?: string): Promise<void> {
  const digits = (whatsappNumber || SHOP_INFO.whatsappNumber).replace(/\D/g, '');
  const normalized = digits.length === 10 ? `91${digits}` : digits || SHOP_INFO.whatsappNumber;
  const url = `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert(
      'Could Not Open WhatsApp',
      `Please open WhatsApp and message +${normalized}.`,
    );
  }
}

export async function openPhoneCall(phone?: string): Promise<void> {
  const number = (phone || SHOP_INFO.phone).replace(/\s+/g, '');
  await Linking.openURL(`tel:${number}`);
}

export async function openExternalUrl(url: string): Promise<void> {
  try {
    await WebBrowser.openBrowserAsync(url, {
      toolbarColor: '#061834',
      controlsColor: '#FFFFFF',
      showTitle: true,
    });
  } catch {
    await Linking.openURL(url);
  }
}

export async function openUpiPayment(upiId?: string, payeeName?: string): Promise<void> {
  const id = (upiId || SHOP_INFO.upiId).replace(/\s+/g, '') || SHOP_INFO.upiId;
  const encodedPa = encodeURIComponent(id).replace(/%40/gi, '@');
  const normalizedPn = (payeeName || SHOP_INFO.upiPayeeName).trim().replace(/\s+/g, ' ');
  const pn = encodeURIComponent(normalizedPn);
  const upiUrl = `upi://pay?pa=${encodedPa}&pn=${pn}&cu=INR`;

  try {
    await Linking.openURL(upiUrl);
  } catch (err) {
    Alert.alert(
      'No UPI App Opened',
      `No UPI app opened. Please scan the QR code or copy the UPI ID (${id}). (${String(err)})`,
    );
  }
}

const TAMIL_REGEX = /[\u0B80-\u0BFF]/;
const LATIN_REGEX = /[A-Za-z]/;

export function splitBilingualLabel(raw: string): { ta: string | null; en: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { ta: null, en: '' };

  const separators = [' — ', ' – ', ' | ', ' / ', ' - '];
  for (const sep of separators) {
    if (!trimmed.includes(sep)) continue;
    const parts = trimmed.split(sep);
    if (parts.length !== 2) continue;
    const a = parts[0].trim();
    const b = parts[1].trim();
    if (TAMIL_REGEX.test(a) && !TAMIL_REGEX.test(b) && LATIN_REGEX.test(b)) {
      return { ta: a, en: b };
    }
    if (!TAMIL_REGEX.test(a) && TAMIL_REGEX.test(b) && LATIN_REGEX.test(a)) {
      return { ta: b, en: a };
    }
  }

  return { ta: null, en: trimmed };
}

export function resolveQrUrl(rawUrl?: string | null): string | null {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${SHOP_INFO.websiteUrl}${trimmed}`;
  }
  return trimmed;
}
