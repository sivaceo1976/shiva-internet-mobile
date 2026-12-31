import { Linking } from 'react-native';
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

export async function openWhatsApp(message: string): Promise<void> {
  const url = `https://wa.me/${SHOP_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
  }
}

export async function openPhoneCall(): Promise<void> {
  const url = `tel:${SHOP_INFO.phone}`;
  await Linking.openURL(url);
}
