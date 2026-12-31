import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useShareIntentContext } from 'expo-share-intent';
import { PRINT_LIMITS } from '../constants/config';
import { navigationRef } from '../navigation/types';
import { SelectedPrintFile } from '../types/api';
import { inferMimeType, isSupportedPrintFile, sanitizeFileName } from '../utils/format';

interface ShareIntentBridgeValue {
  pendingSharedFiles: SelectedPrintFile[];
  pendingShareWarning: string | null;
  pendingShareNote: string | null;
  consumePendingSharedFiles: () => {
    files: SelectedPrintFile[];
    warning: string | null;
    note: string | null;
  };
}

const ShareIntentBridgeContext = createContext<ShareIntentBridgeValue>({
  pendingSharedFiles: [],
  pendingShareWarning: null,
  pendingShareNote: null,
  consumePendingSharedFiles: () => ({ files: [], warning: null, note: null }),
});

export function ShareIntentBridge({ children }: { children: React.ReactNode }) {
  const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntentContext();
  const [pendingSharedFiles, setPendingSharedFiles] = useState<SelectedPrintFile[]>([]);
  const [pendingShareWarning, setPendingShareWarning] = useState<string | null>(null);
  const [pendingShareNote, setPendingShareNote] = useState<string | null>(null);

  useEffect(() => {
    if (!hasShareIntent) return;

    const incoming = shareIntent.files ?? [];
    const accepted: SelectedPrintFile[] = [];
    const rejectedNames: string[] = [];

    incoming.forEach((file, index) => {
      const name = sanitizeFileName(file.fileName, `shared-${Date.now()}-${index + 1}`);
      const mimeType = inferMimeType(name, file.mimeType);
      const validation = isSupportedPrintFile(name, mimeType, file.size);

      if (!validation.valid) {
        rejectedNames.push(
          validation.reason === 'size'
            ? `${name} (> ${PRINT_LIMITS.maxFileSizeMb} MB)`
            : `${name} (unsupported format)`,
        );
        return;
      }

      if (accepted.length >= PRINT_LIMITS.maxFiles) {
        rejectedNames.push(`${name} (max ${PRINT_LIMITS.maxFiles} files)`);
        return;
      }

      // On Android, `expo-share-intent` provides a readable file/content path in `file.path`.
      const uri = file.path.startsWith('file://') || file.path.startsWith('content://')
        ? file.path
        : `file://${file.path}`;

      accepted.push({
        id: `share-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
        uri,
        name,
        mimeType,
        size: file.size ?? undefined,
        isImage: mimeType.startsWith('image/'),
        source: 'share',
      });
    });

    if (accepted.length > 0) {
      setPendingSharedFiles((prev) => [...prev, ...accepted].slice(0, PRINT_LIMITS.maxFiles));
    }

    if (rejectedNames.length > 0) {
      setPendingShareWarning(`Skipped: ${rejectedNames.join(', ')}`);
    } else if (accepted.length === 0 && !shareIntent.text) {
      setPendingShareWarning('Only PDF, JPG, PNG, and WEBP files can be printed.');
    }

    if (shareIntent.text?.trim()) {
      setPendingShareNote(shareIntent.text.trim());
    }

    // Navigate directly to the Quick Print tab when content is shared into the app.
    const navigateToPrint = () => {
      if (navigationRef.isReady()) {
        navigationRef.navigate('QuickPrint');
        return true;
      }
      return false;
    };

    if (!navigateToPrint()) {
      const retry = setTimeout(navigateToPrint, 250);
      resetShareIntent();
      return () => clearTimeout(retry);
    }

    resetShareIntent();
  }, [hasShareIntent, shareIntent, resetShareIntent]);

  const consumePendingSharedFiles = useCallback(() => {
    const payload = {
      files: pendingSharedFiles,
      warning: pendingShareWarning,
      note: pendingShareNote,
    };
    setPendingSharedFiles([]);
    setPendingShareWarning(null);
    setPendingShareNote(null);
    return payload;
  }, [pendingSharedFiles, pendingShareWarning, pendingShareNote]);

  return (
    <ShareIntentBridgeContext.Provider
      value={{
        pendingSharedFiles,
        pendingShareWarning,
        pendingShareNote,
        consumePendingSharedFiles,
      }}
    >
      {children}
    </ShareIntentBridgeContext.Provider>
  );
}

export function usePendingSharedFiles() {
  return useContext(ShareIntentBridgeContext);
}
