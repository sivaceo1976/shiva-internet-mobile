import { API_ENDPOINTS } from '../constants/config';
import {
  BulletinItem,
  BulletinsApiResponse,
  PrintColorMode,
  PrintDropApiResponse,
  PrintSideMode,
  SelectedPrintFile,
  ServiceItem,
  ServicesApiResponse,
  ShopApiResponse,
  ShopSettings,
  TrackedApplication,
  TrackOrderApiResponse,
} from '../types/api';

async function readJsonSafe<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchServices(signal?: AbortSignal): Promise<ServiceItem[]> {
  const response = await fetch(API_ENDPOINTS.services, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch services (HTTP ${response.status}).`);
  }

  const data = await readJsonSafe<ServicesApiResponse>(response);
  if (!data || !Array.isArray(data.services)) {
    throw new Error('Unexpected services response format from server.');
  }

  return data.services
    .filter((service) => service.is_active !== false)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

export async function fetchShopSettings(signal?: AbortSignal): Promise<ShopSettings> {
  const response = await fetch(`${API_ENDPOINTS.shop}?t=${Date.now()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch shop settings (HTTP ${response.status}).`);
  }

  const data = await readJsonSafe<ShopApiResponse>(response);
  if (!data?.settings) {
    throw new Error('Unexpected shop settings response from server.');
  }

  return data.settings;
}

export async function fetchBulletins(signal?: AbortSignal): Promise<BulletinItem[]> {
  const response = await fetch(API_ENDPOINTS.bulletins, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch bulletins (HTTP ${response.status}).`);
  }

  const data = await readJsonSafe<BulletinsApiResponse>(response);
  if (!data || !Array.isArray(data.bulletins)) {
    throw new Error('Unexpected bulletins response from server.');
  }

  return data.bulletins.filter((item) => item.is_active !== false);
}

export function buildPrintNote(options: {
  copies: number;
  colorMode: PrintColorMode;
  sideMode: PrintSideMode;
  customNote: string;
}): string {
  const modeLabel = options.colorMode === 'color' ? 'Color' : 'B&W';
  const sideLabel = options.sideMode === 'double' ? 'Double-sided' : 'Single-sided';
  const summary = `Copies: ${options.copies} | Mode: ${modeLabel} | Sides: ${sideLabel}`;
  const trimmed = options.customNote.trim();
  return trimmed ? `[${summary}]\n${trimmed}` : `[${summary}]`;
}

export function uploadPrintDrop(params: {
  files: SelectedPrintFile[];
  copies: number;
  colorMode: PrintColorMode;
  sideMode: PrintSideMode;
  customNote: string;
  onProgress?: (percent: number) => void;
}): Promise<PrintDropApiResponse> {
  const formData = new FormData();

  params.files.forEach((file) => {
    // React Native FormData expects { uri, name, type } objects for multipart file uploads.
    formData.append('files', {
      uri: file.uri,
      name: file.name,
      type: file.mimeType,
    } as unknown as Blob);
  });

  const note = buildPrintNote({
    copies: params.copies,
    colorMode: params.colorMode,
    sideMode: params.sideMode,
    customNote: params.customNote,
  });
  formData.append('note', note);

  return new Promise<PrintDropApiResponse>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', API_ENDPOINTS.printDrop);
    xhr.timeout = 90000;
    xhr.setRequestHeader('Accept', 'application/json');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0 && params.onProgress) {
        const pct = Math.min(94, Math.round((event.loaded / event.total) * 86) + 8);
        params.onProgress(pct);
      }
    };

    xhr.onload = () => {
      let parsed: (PrintDropApiResponse & { error?: string }) | null = null;
      try {
        parsed = JSON.parse(xhr.responseText) as PrintDropApiResponse & { error?: string };
      } catch {
        parsed = null;
      }

      if (xhr.status >= 200 && xhr.status < 300 && parsed) {
        params.onProgress?.(100);
        resolve({
          jobs: Array.isArray(parsed.jobs) ? parsed.jobs : [],
          emailSent: !!parsed.emailSent,
          warning: parsed.warning,
        });
        return;
      }

      const message =
        parsed?.error ||
        `Upload failed (HTTP ${xhr.status}). Please try again. / பதிவேற்றம் தோல்வியடைந்தது.`;
      reject(new Error(message));
    };

    xhr.onerror = () => {
      reject(
        new Error(
          'Network error. Please check your internet connection. / இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
        ),
      );
    };

    xhr.ontimeout = () => {
      reject(
        new Error(
          'Upload timed out. Please try smaller files or check your connection. / பதிவேற்ற நேரம் முடிந்தது.',
        ),
      );
    };

    xhr.send(formData);
  });
}

export async function trackApplication(
  trackingId: string,
  pin: string,
): Promise<TrackedApplication> {
  const response = await fetch(API_ENDPOINTS.trackOrder, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      tracking_id: trackingId.trim(),
      pin: pin.trim(),
    }),
  });

  const data = await readJsonSafe<TrackOrderApiResponse & { error?: string }>(response);

  if (!response.ok) {
    throw new Error(
      data?.error ||
        'Invalid Order ID or 4-digit security PIN. / தவறான Order ID அல்லது PIN.',
    );
  }

  if (!data?.application) {
    throw new Error('Could not read order details from server.');
  }

  return data.application;
}
