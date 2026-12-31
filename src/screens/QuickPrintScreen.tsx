import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader } from '../components/AppHeader';
import { PRINT_LIMITS } from '../constants/config';
import { Colors, Radius, Shadow, Spacing } from '../constants/theme';
import { usePendingSharedFiles } from '../context/ShareIntentBridge';
import { useLanguage } from '../i18n/LanguageContext';
import { uploadPrintDrop } from '../services/api';
import {
  PrintColorMode,
  PrintDropApiResponse,
  PrintSideMode,
  SelectedPrintFile,
} from '../types/api';
import {
  formatBytes,
  inferMimeType,
  isSupportedPrintFile,
  sanitizeFileName,
} from '../utils/format';

export function QuickPrintScreen() {
  const { t, ta, en, mode } = useLanguage();
  const { pendingSharedFiles, pendingShareWarning, pendingShareNote, consumePendingSharedFiles } =
    usePendingSharedFiles();

  const [files, setFiles] = useState<SelectedPrintFile[]>([]);
  const [copies, setCopies] = useState(1);
  const [colorMode, setColorMode] = useState<PrintColorMode>('bw');
  const [sideMode, setSideMode] = useState<PrintSideMode>('single');
  const [notes, setNotes] = useState('');
  const [sharedBannerVisible, setSharedBannerVisible] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<PrintDropApiResponse | null>(null);

  const appendFiles = useCallback(
    (incoming: SelectedPrintFile[], showShareBanner = false) => {
      if (incoming.length === 0) return;

      setResult(null);
      setError(null);

      setFiles((prev) => {
        const remainingSlots = PRINT_LIMITS.maxFiles - prev.length;
        if (remainingSlots <= 0) {
          setError(t('errMaxFiles'));
          return prev;
        }
        const toAdd = incoming.slice(0, remainingSlots);
        if (incoming.length > remainingSlots) {
          setError(t('errMaxFiles'));
        }
        if (showShareBanner && toAdd.length > 0) {
          setSharedBannerVisible(true);
        }
        return [...prev, ...toAdd];
      });
    },
    [t],
  );

  // Pull any PDF/images received from WhatsApp / Gmail via Android Share Intent
  useEffect(() => {
    if (
      pendingSharedFiles.length === 0 &&
      !pendingShareWarning &&
      !pendingShareNote
    ) {
      return;
    }

    const payload = consumePendingSharedFiles();
    if (payload.files.length > 0) {
      appendFiles(payload.files, true);
    }
    if (payload.note) {
      setNotes((prev) => (prev.trim() ? `${prev}\n${payload.note}` : payload.note!));
    }
    if (payload.warning) {
      setError(payload.warning);
    }
  }, [
    pendingSharedFiles,
    pendingShareWarning,
    pendingShareNote,
    consumePendingSharedFiles,
    appendFiles,
  ]);

  const handlePickDocuments = async () => {
    setError(null);
    if (files.length >= PRINT_LIMITS.maxFiles) {
      setError(t('errMaxFiles'));
      return;
    }

    try {
      const pickerResult = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (pickerResult.canceled) return;

      const accepted: SelectedPrintFile[] = [];
      const errors: string[] = [];

      pickerResult.assets.forEach((asset, index) => {
        const name = sanitizeFileName(asset.name, `doc-${Date.now()}-${index + 1}`);
        const mimeType = inferMimeType(name, asset.mimeType);
        const validation = isSupportedPrintFile(name, mimeType, asset.size);

        if (!validation.valid) {
          errors.push(
            validation.reason === 'size'
              ? `${name}: max ${PRINT_LIMITS.maxFileSizeMb} MB`
              : `${name}: PDF/JPG/PNG/WEBP only`,
          );
          return;
        }

        accepted.push({
          id: `doc-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
          uri: asset.uri,
          name,
          mimeType,
          size: asset.size,
          isImage: mimeType.startsWith('image/'),
          source: 'document',
        });
      });

      if (accepted.length > 0) appendFiles(accepted);
      if (errors.length > 0) setError(errors.join(' • '));
    } catch {
      setError('Unable to open document picker. Please try again.');
    }
  };

  const handlePickGallery = async () => {
    setError(null);
    if (files.length >= PRINT_LIMITS.maxFiles) {
      setError(t('errMaxFiles'));
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(t('pickGallery'), t('errGalleryPermission'));
      return;
    }

    try {
      const remaining = Math.max(1, PRINT_LIMITS.maxFiles - files.length);
      const pickerResult = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: remaining,
        quality: 0.9,
      });

      if (pickerResult.canceled) return;

      const accepted: SelectedPrintFile[] = [];
      const errors: string[] = [];

      pickerResult.assets.forEach((asset, index) => {
        const name = sanitizeFileName(
          asset.fileName,
          `photo-${Date.now()}-${index + 1}.jpg`,
        );
        const mimeType = inferMimeType(name, asset.mimeType);
        const validation = isSupportedPrintFile(name, mimeType, asset.fileSize);

        if (!validation.valid) {
          errors.push(
            validation.reason === 'size'
              ? `${name}: max ${PRINT_LIMITS.maxFileSizeMb} MB`
              : `${name}: unsupported image format`,
          );
          return;
        }

        accepted.push({
          id: `gal-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
          uri: asset.uri,
          name,
          mimeType,
          size: asset.fileSize,
          isImage: true,
          source: 'gallery',
        });
      });

      if (accepted.length > 0) appendFiles(accepted);
      if (errors.length > 0) setError(errors.join(' • '));
    } catch {
      setError('Unable to open gallery. Please try again.');
    }
  };

  const handleOpenCamera = async () => {
    setError(null);
    if (files.length >= PRINT_LIMITS.maxFiles) {
      setError(t('errMaxFiles'));
      return;
    }

    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(t('openCamera'), t('errCameraPermission'));
      return;
    }

    try {
      const cameraResult = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.9,
      });

      if (cameraResult.canceled || !cameraResult.assets[0]) return;

      const asset = cameraResult.assets[0];
      const name = sanitizeFileName(asset.fileName, `scan-${Date.now()}.jpg`);
      const mimeType = inferMimeType(name, asset.mimeType);

      appendFiles([
        {
          id: `cam-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          uri: asset.uri,
          name,
          mimeType,
          size: asset.fileSize,
          isImage: true,
          source: 'camera',
        },
      ]);
    } catch {
      setError('Unable to open camera. Please try again.');
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((item) => item.id !== id));
    setError(null);
  };

  const handleResetAll = () => {
    setFiles([]);
    setCopies(1);
    setColorMode('bw');
    setSideMode('single');
    setNotes('');
    setSharedBannerVisible(false);
    setError(null);
    setProgress(0);
    setResult(null);
  };

  const handleSubmit = async () => {
    if (files.length === 0) {
      setError(t('errNoFiles'));
      return;
    }

    setUploading(true);
    setError(null);
    setProgress(10);

    try {
      const response = await uploadPrintDrop({
        files,
        copies,
        colorMode,
        sideMode,
        customNote: notes,
        onProgress: setProgress,
      });
      setResult(response);
      setSharedBannerVisible(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Upload failed. Please try again. / பதிவேற்றம் தோல்வியடைந்தது.',
      );
      setProgress(0);
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <AppHeader
        title={t('tabQuickPrint')}
        subtitle={t('printHeaderSub')}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {result ? (
            <View style={styles.successCard}>
              <View style={styles.successIconCircle}>
                <Ionicons name="checkmark-done" size={34} color="#FFFFFF" />
              </View>
              <Text style={styles.successTitle}>{t('uploadSuccessTitle')}</Text>
              <Text style={styles.successSub}>{t('uploadSuccessSub')}</Text>

              {result.warning ? (
                <View style={styles.warningBox}>
                  <Ionicons name="warning-outline" size={16} color={Colors.warningDark} />
                  <Text style={styles.warningText}>{result.warning}</Text>
                </View>
              ) : null}

              <View style={styles.jobsList}>
                {result.jobs.map((job) => (
                  <View key={job.id} style={styles.jobRow}>
                    <View style={styles.flex}>
                      <Text style={styles.jobName} numberOfLines={1}>
                        {job.original_name}
                      </Text>
                      <Text style={styles.jobLabel}>{t('jobCodeLabel')}</Text>
                    </View>
                    <View style={styles.jobCodePill}>
                      <Text style={styles.jobCodeText}>{job.job_code}</Text>
                    </View>
                  </View>
                ))}
              </View>

              <TouchableOpacity
                style={styles.sendAnotherBtn}
                activeOpacity={0.86}
                onPress={handleResetAll}
              >
                <Ionicons name="cloud-upload-outline" size={18} color="#FFFFFF" />
                <Text style={styles.sendAnotherText}>{t('sendAnother')}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {sharedBannerVisible && (
                <View style={styles.sharedBanner}>
                  <Ionicons name="share-social" size={20} color={Colors.successDark} />
                  <View style={styles.flex}>
                    <Text style={styles.sharedBannerTitle}>{t('sharedBannerTitle')}</Text>
                    <Text style={styles.sharedBannerSub}>{t('sharedBannerSub')}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setSharedBannerVisible(false)}>
                    <Ionicons name="close" size={18} color={Colors.successDark} />
                  </TouchableOpacity>
                </View>
              )}

              {/* Picker buttons */}
              <View style={styles.pickerGrid}>
                <TouchableOpacity
                  style={[styles.pickerBtn, styles.pickerBtnPrimary]}
                  activeOpacity={0.85}
                  disabled={uploading}
                  onPress={() => void handlePickDocuments()}
                >
                  <View style={[styles.pickerIcon, { backgroundColor: Colors.primary }]}>
                    <Ionicons name="document-text-outline" size={22} color="#FFFFFF" />
                  </View>
                  <Text style={styles.pickerLabel} numberOfLines={2}>
                    {mode === 'en' ? en('pickDocument') : ta('pickDocument')}
                  </Text>
                  {mode === 'both' && (
                    <Text style={styles.pickerSub}>PDF / File</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.pickerBtn, styles.pickerBtnGallery]}
                  activeOpacity={0.85}
                  disabled={uploading}
                  onPress={() => void handlePickGallery()}
                >
                  <View style={[styles.pickerIcon, { backgroundColor: '#7C3AED' }]}>
                    <Ionicons name="images-outline" size={22} color="#FFFFFF" />
                  </View>
                  <Text style={styles.pickerLabel} numberOfLines={2}>
                    {mode === 'en' ? en('pickGallery') : ta('pickGallery')}
                  </Text>
                  {mode === 'both' && (
                    <Text style={styles.pickerSub}>Gallery</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.pickerBtn, styles.pickerBtnCamera]}
                  activeOpacity={0.85}
                  disabled={uploading}
                  onPress={() => void handleOpenCamera()}
                >
                  <View style={[styles.pickerIcon, { backgroundColor: Colors.success }]}>
                    <Ionicons name="camera-outline" size={22} color="#FFFFFF" />
                  </View>
                  <Text style={styles.pickerLabel} numberOfLines={2}>
                    {mode === 'en' ? en('openCamera') : ta('openCamera')}
                  </Text>
                  {mode === 'both' && (
                    <Text style={styles.pickerSub}>Camera</Text>
                  )}
                </TouchableOpacity>
              </View>

              <Text style={styles.limitHint}>{t('maxFilesHint')}</Text>

              {/* Selected Files Card */}
              <View style={styles.card}>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.cardTitle}>
                    {t('selectedFilesTitle')} ({files.length}/{PRINT_LIMITS.maxFiles})
                  </Text>
                  {files.length > 0 && !uploading && (
                    <TouchableOpacity onPress={() => setFiles([])}>
                      <Text style={styles.clearText}>{t('clearAll')}</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {files.length === 0 ? (
                  <View style={styles.emptyFiles}>
                    <Ionicons
                      name="cloud-upload-outline"
                      size={32}
                      color={Colors.textSubtle}
                    />
                    <Text style={styles.emptyFilesTitle}>{t('noFilesSelected')}</Text>
                    <Text style={styles.emptyFilesHint}>{t('noFilesHint')}</Text>
                  </View>
                ) : (
                  <View style={styles.fileList}>
                    {files.map((item) => (
                      <View key={item.id} style={styles.fileItem}>
                        {item.isImage ? (
                          <Image source={{ uri: item.uri }} style={styles.fileThumb} />
                        ) : (
                          <View style={styles.pdfThumb}>
                            <Ionicons name="document-text" size={22} color={Colors.error} />
                          </View>
                        )}
                        <View style={styles.flex}>
                          <Text style={styles.fileName} numberOfLines={1}>
                            {item.name}
                          </Text>
                          <View style={styles.fileMetaRow}>
                            <Text style={styles.fileMeta}>
                              {item.isImage ? 'IMAGE' : 'PDF'}
                              {item.size ? ` • ${formatBytes(item.size)}` : ''}
                            </Text>
                            {item.source === 'share' && (
                              <View style={styles.sharedChip}>
                                <Text style={styles.sharedChipText}>SHARED</Text>
                              </View>
                            )}
                          </View>
                        </View>
                        {!uploading && (
                          <TouchableOpacity
                            accessibilityRole="button"
                            accessibilityLabel={`Remove ${item.name}`}
                            onPress={() => removeFile(item.id)}
                            style={styles.removeBtn}
                          >
                            <Ionicons name="trash-outline" size={17} color={Colors.error} />
                          </TouchableOpacity>
                        )}
                      </View>
                    ))}
                  </View>
                )}
              </View>

              {/* Print Options Card */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>{t('printOptionsTitle')}</Text>

                {/* Copies stepper */}
                <View style={styles.optionRow}>
                  <Text style={styles.optionLabel}>{t('copiesLabel')}</Text>
                  <View style={styles.stepper}>
                    <TouchableOpacity
                      style={[styles.stepBtn, copies <= 1 && styles.stepBtnDisabled]}
                      disabled={uploading || copies <= 1}
                      onPress={() => setCopies((c) => Math.max(1, c - 1))}
                    >
                      <Ionicons name="remove" size={18} color={Colors.primaryDark} />
                    </TouchableOpacity>
                    <Text style={styles.copiesCount}>{copies}</Text>
                    <TouchableOpacity
                      style={[
                        styles.stepBtn,
                        copies >= PRINT_LIMITS.maxCopies && styles.stepBtnDisabled,
                      ]}
                      disabled={uploading || copies >= PRINT_LIMITS.maxCopies}
                      onPress={() =>
                        setCopies((c) => Math.min(PRINT_LIMITS.maxCopies, c + 1))
                      }
                    >
                      <Ionicons name="add" size={18} color={Colors.primaryDark} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Color mode */}
                <View style={styles.optionBlock}>
                  <Text style={styles.optionLabel}>{t('colorModeLabel')}</Text>
                  <View style={styles.segmented}>
                    <TouchableOpacity
                      style={[
                        styles.segmentBtn,
                        colorMode === 'bw' && styles.segmentActive,
                      ]}
                      disabled={uploading}
                      onPress={() => setColorMode('bw')}
                    >
                      <Ionicons
                        name="contrast-outline"
                        size={16}
                        color={colorMode === 'bw' ? '#FFFFFF' : Colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.segmentText,
                          colorMode === 'bw' && styles.segmentTextActive,
                        ]}
                      >
                        {t('modeBW')}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.segmentBtn,
                        colorMode === 'color' && styles.segmentActiveColor,
                      ]}
                      disabled={uploading}
                      onPress={() => setColorMode('color')}
                    >
                      <Ionicons
                        name="color-palette-outline"
                        size={16}
                        color={colorMode === 'color' ? '#FFFFFF' : Colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.segmentText,
                          colorMode === 'color' && styles.segmentTextActive,
                        ]}
                      >
                        {t('modeColor')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Sides */}
                <View style={styles.optionBlock}>
                  <Text style={styles.optionLabel}>{t('sidesLabel')}</Text>
                  <View style={styles.segmented}>
                    <TouchableOpacity
                      style={[
                        styles.segmentBtn,
                        sideMode === 'single' && styles.segmentActive,
                      ]}
                      disabled={uploading}
                      onPress={() => setSideMode('single')}
                    >
                      <Text
                        style={[
                          styles.segmentText,
                          sideMode === 'single' && styles.segmentTextActive,
                        ]}
                      >
                        {t('sideSingle')}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.segmentBtn,
                        sideMode === 'double' && styles.segmentActive,
                      ]}
                      disabled={uploading}
                      onPress={() => setSideMode('double')}
                    >
                      <Text
                        style={[
                          styles.segmentText,
                          sideMode === 'double' && styles.segmentTextActive,
                        ]}
                      >
                        {t('sideDouble')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Notes */}
                <View style={styles.optionBlock}>
                  <Text style={styles.optionLabel}>{t('notesLabel')}</Text>
                  <TextInput
                    style={styles.notesInput}
                    value={notes}
                    onChangeText={setNotes}
                    placeholder={t('notesPlaceholder')}
                    placeholderTextColor={Colors.textSubtle}
                    multiline
                    numberOfLines={3}
                    editable={!uploading}
                    textAlignVertical="top"
                  />
                </View>
              </View>

              {error ? (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle" size={18} color={Colors.error} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              {uploading && (
                <View style={styles.progressWrap}>
                  <View style={styles.progressHeader}>
                    <Text style={styles.progressLabel}>{t('uploading')}</Text>
                    <Text style={styles.progressPct}>{progress}%</Text>
                  </View>
                  <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${progress}%` }]} />
                  </View>
                </View>
              )}

              <TouchableOpacity
                style={[
                  styles.submitBtn,
                  (uploading || files.length === 0) && styles.submitBtnDisabled,
                ]}
                activeOpacity={0.86}
                disabled={uploading}
                onPress={() => void handleSubmit()}
              >
                {uploading ? (
                  <>
                    <ActivityIndicator size="small" color="#FFFFFF" />
                    <Text style={styles.submitText}>
                      {t('uploading')} {progress}%
                    </Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="send" size={18} color="#FFFFFF" />
                    <Text style={styles.submitText}>
                      {t('sendToPrint')}
                      {files.length > 0 ? ` (${files.length})` : ''}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl + 24,
    gap: Spacing.md,
  },
  sharedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.successBg,
    borderWidth: 1,
    borderColor: Colors.successBorder,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  sharedBannerTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.successDark,
  },
  sharedBannerSub: {
    fontSize: 11.5,
    color: Colors.successDark,
    marginTop: 1,
  },
  pickerGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  pickerBtn: {
    flex: 1,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs + 2,
    alignItems: 'center',
    borderWidth: 1.5,
    gap: 6,
    ...Shadow.subtle,
  },
  pickerBtnPrimary: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primaryBorder,
  },
  pickerBtnGallery: {
    backgroundColor: '#F5F3FF',
    borderColor: '#DDD6FE',
  },
  pickerBtnCamera: {
    backgroundColor: Colors.successBg,
    borderColor: Colors.successBorder,
  },
  pickerIcon: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: Colors.text,
    textAlign: 'center',
    lineHeight: 15,
  },
  pickerSub: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  limitHint: {
    fontSize: 11.5,
    color: Colors.textMuted,
    textAlign: 'center',
    fontWeight: '600',
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
    ...Shadow.card,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text,
  },
  clearText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.error,
  },
  emptyFiles: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.borderStrong,
    borderRadius: Radius.md,
    backgroundColor: Colors.background,
    gap: 6,
  },
  emptyFilesTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  emptyFilesHint: {
    fontSize: 11.5,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 17,
  },
  fileList: {
    gap: Spacing.sm,
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    padding: Spacing.sm + 2,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  fileThumb: {
    width: 46,
    height: 46,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceAlt,
  },
  pdfThumb: {
    width: 46,
    height: 46,
    borderRadius: Radius.sm,
    backgroundColor: Colors.errorBg,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  fileMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  fileMeta: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  sharedChip: {
    backgroundColor: Colors.successBg,
    borderWidth: 1,
    borderColor: Colors.successBorder,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: Radius.full,
  },
  sharedChipText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: Colors.successDark,
  },
  removeBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: Colors.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  optionBlock: {
    gap: 6,
  },
  optionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    padding: 4,
  },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnDisabled: {
    opacity: 0.4,
  },
  copiesCount: {
    minWidth: 32,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.md,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: Radius.sm + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: Spacing.sm,
  },
  segmentActive: {
    backgroundColor: Colors.headerBg,
  },
  segmentActiveColor: {
    backgroundColor: Colors.primary,
  },
  segmentText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  notesInput: {
    minHeight: 82,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontSize: 13.5,
    color: Colors.text,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.errorBg,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  errorText: {
    flex: 1,
    fontSize: 12.5,
    color: Colors.errorDark,
    fontWeight: '600',
  },
  progressWrap: {
    gap: 6,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  progressPct: {
    fontSize: 12.5,
    fontWeight: '800',
    color: Colors.primary,
  },
  progressTrack: {
    height: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
  },
  submitBtn: {
    height: 54,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...Shadow.floating,
  },
  submitBtnDisabled: {
    opacity: 0.65,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '800',
  },
  successCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.successBorder,
    alignItems: 'center',
    gap: Spacing.md,
    ...Shadow.card,
  },
  successIconCircle: {
    width: 68,
    height: 68,
    borderRadius: Radius.full,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.successDark,
    textAlign: 'center',
  },
  successSub: {
    fontSize: 13.5,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  warningBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.warningBg,
    borderColor: Colors.warningBorder,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    color: Colors.warningDark,
    fontWeight: '600',
  },
  jobsList: {
    width: '100%',
    gap: Spacing.sm,
  },
  jobRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  jobName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  jobLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  jobCodePill: {
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.sm,
  },
  jobCodeText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: Colors.primaryDark,
    fontFamily: Platform.OS === 'android' ? 'monospace' : 'Courier',
  },
  sendAnotherBtn: {
    width: '100%',
    height: 50,
    borderRadius: Radius.md,
    backgroundColor: Colors.success,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: Spacing.xs,
  },
  sendAnotherText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
});
