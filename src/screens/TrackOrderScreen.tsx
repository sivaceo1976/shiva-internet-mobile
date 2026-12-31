import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader } from '../components/AppHeader';
import { OrderStatusBadge, PaymentStatusBadge } from '../components/StatusBadge';
import { API_ENDPOINTS, SHOP_INFO } from '../constants/config';
import { Colors, Radius, Shadow, Spacing } from '../constants/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { trackApplication } from '../services/api';
import { loadRecentTracks, saveRecentTrack } from '../services/storage';
import { RecentTrackEntry, TrackedApplication } from '../types/api';
import { formatBytes, formatInr, formatTimestamp, openWhatsApp } from '../utils/format';

export function TrackOrderScreen() {
  const { t, ta, en, mode } = useLanguage();

  const [orderId, setOrderId] = useState('');
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [application, setApplication] = useState<TrackedApplication | null>(null);
  const [recentTracks, setRecentTracks] = useState<RecentTrackEntry[]>([]);

  useEffect(() => {
    void loadRecentTracks().then(setRecentTracks);
  }, []);

  const handleTrack = async () => {
    const trimmedId = orderId.trim();
    const trimmedPin = pin.trim();

    if (!trimmedId) {
      setError(t('errOrderIdRequired'));
      return;
    }
    if (!/^\d{4}$/.test(trimmedPin)) {
      setError(t('errPinInvalid'));
      return;
    }

    setSubmitting(true);
    setError(null);
    setApplication(null);

    try {
      const app = await trackApplication(trimmedId, trimmedPin);
      setApplication(app);
      const updatedRecent = await saveRecentTrack({
        trackingId: app.tracking_id,
        serviceTitle: app.service_title_snapshot,
        status: app.status,
        checkedAt: Date.now(),
      });
      setRecentTracks(updatedRecent);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Verification failed. Please check your Order ID and PIN.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDownload = async (token?: string) => {
    if (!token) return;
    const url = API_ENDPOINTS.trackDownload(token);
    await WebBrowser.openBrowserAsync(url);
  };

  const handleAskPinOnWhatsApp = () => {
    const idText = orderId.trim() || '[Order ID]';
    const msg = `Hi Shiva Internet Center, I need my 4-digit security PIN for Order ID: ${idText}`;
    void openWhatsApp(msg);
  };

  const completedDocs = (application?.documents || []).filter(
    (doc) => !!doc.download_token,
  );
  const primaryDownloadToken =
    application?.completed_doc_download_token ||
    completedDocs[completedDocs.length - 1]?.download_token;

  const progressStep = application
    ? application.status === 'Pending'
      ? 1
      : application.status === 'In Progress'
        ? 2
        : 3
    : 0;
  const isIssueStatus =
    application?.status === 'Rejected' || application?.status === 'Error';

  return (
    <View style={styles.screen}>
      <AppHeader
        title={t('tabTrack')}
        subtitle={t('trackHeaderSub')}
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
          {!application ? (
            <>
              <View style={styles.formCard}>
                <View style={styles.privacyBanner}>
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={20}
                    color={Colors.primary}
                  />
                  <Text style={styles.privacyText}>{t('privacyBanner')}</Text>
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>{t('orderIdLabel')}</Text>
                  <TextInput
                    style={styles.input}
                    value={orderId}
                    onChangeText={(val) => {
                      setOrderId(val);
                      if (error) setError(null);
                    }}
                    placeholder={t('orderIdPlaceholder')}
                    placeholderTextColor={Colors.textSubtle}
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="next"
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>{t('pinLabel')}</Text>
                  <TextInput
                    style={[styles.input, styles.pinInput]}
                    value={pin}
                    onChangeText={(val) => {
                      const digits = val.replace(/\D/g, '').slice(0, 4);
                      setPin(digits);
                      if (error) setError(null);
                    }}
                    placeholder={t('pinPlaceholder')}
                    placeholderTextColor={Colors.textSubtle}
                    keyboardType="number-pad"
                    maxLength={4}
                    secureTextEntry
                    returnKeyType="done"
                    onSubmitEditing={() => void handleTrack()}
                  />
                </View>

                {error ? (
                  <View style={styles.errorBox}>
                    <Ionicons name="alert-circle" size={18} color={Colors.error} />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                ) : null}

                <TouchableOpacity
                  style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
                  activeOpacity={0.86}
                  disabled={submitting}
                  onPress={() => void handleTrack()}
                >
                  {submitting ? (
                    <>
                      <ActivityIndicator color="#FFFFFF" size="small" />
                      <Text style={styles.submitText}>{t('checkingOrder')}</Text>
                    </>
                  ) : (
                    <>
                      <Ionicons name="shield-checkmark" size={18} color="#FFFFFF" />
                      <Text style={styles.submitText}>{t('trackSubmit')}</Text>
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.helpRow}
                  activeOpacity={0.8}
                  onPress={handleAskPinOnWhatsApp}
                >
                  <Ionicons name="logo-whatsapp" size={16} color={Colors.whatsapp} />
                  <Text style={styles.helpText}>{t('needPinHelp')}</Text>
                </TouchableOpacity>
              </View>

              {recentTracks.length > 0 && (
                <View style={styles.recentSection}>
                  <Text style={styles.recentTitle}>{t('recentTracks')}</Text>
                  <View style={styles.recentList}>
                    {recentTracks.map((entry) => (
                      <TouchableOpacity
                        key={entry.trackingId}
                        style={styles.recentCard}
                        activeOpacity={0.8}
                        onPress={() => {
                          setOrderId(entry.trackingId);
                          setPin('');
                          setError(null);
                        }}
                      >
                        <View style={styles.recentTextBlock}>
                          <Text style={styles.recentId}>{entry.trackingId}</Text>
                          <Text style={styles.recentService} numberOfLines={1}>
                            {entry.serviceTitle}
                          </Text>
                        </View>
                        <OrderStatusBadge status={entry.status} />
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
            </>
          ) : (
            <View style={styles.resultWrap}>
              {/* Verified header bar */}
              <View style={styles.verifiedBar}>
                <View style={styles.verifiedLeft}>
                  <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
                  <Text style={styles.verifiedText}>{t('verifiedSuccess')}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    setApplication(null);
                    setPin('');
                    setError(null);
                  }}
                >
                  <Text style={styles.trackAnotherText}>{t('trackAnother')}</Text>
                </TouchableOpacity>
              </View>

              {/* Main Order Card */}
              <View style={styles.orderCard}>
                <View style={styles.orderTop}>
                  <Text style={styles.orderIdCode}>{application.tracking_id}</Text>
                  <Text style={styles.orderServiceTitle}>
                    {application.service_title_snapshot}
                  </Text>
                  <View style={styles.badgesRow}>
                    <OrderStatusBadge status={application.status} />
                    <PaymentStatusBadge status={application.payment_status} />
                  </View>
                </View>

                <View style={styles.orderBody}>
                  {/* Download Card */}
                  {application.has_completed_doc && primaryDownloadToken ? (
                    <View style={styles.downloadCard}>
                      <View style={styles.downloadHeader}>
                        <Ionicons name="document-attach" size={24} color="#FFFFFF" />
                        <View style={styles.flex}>
                          <Text style={styles.downloadEyebrow}>
                            {t('readyToDownload')}
                          </Text>
                          <Text style={styles.downloadTitle}>
                            {completedDocs[completedDocs.length - 1]?.document_label ||
                              'Completed Certificate'}
                          </Text>
                        </View>
                      </View>
                      <TouchableOpacity
                        style={styles.downloadBtn}
                        activeOpacity={0.88}
                        onPress={() => void handleOpenDownload(primaryDownloadToken)}
                      >
                        <Ionicons name="download-outline" size={18} color={Colors.successDark} />
                        <Text style={styles.downloadBtnText}>{t('downloadPdf')}</Text>
                      </TouchableOpacity>
                      <Text style={styles.downloadHint}>{t('downloadNote')}</Text>
                    </View>
                  ) : (
                    <View style={styles.pendingDocBox}>
                      <Ionicons name="time-outline" size={18} color={Colors.textMuted} />
                      <Text style={styles.pendingDocText}>{t('noCompletedDocYet')}</Text>
                    </View>
                  )}

                  {/* Step Tracker */}
                  <View style={styles.stepsRow}>
                    {[
                      {
                        label:
                          mode === 'en' ? en('statusSubmitted') : ta('statusSubmitted'),
                        icon: 'receipt-outline' as const,
                      },
                      {
                        label:
                          mode === 'en'
                            ? en('statusInProgress')
                            : ta('statusInProgress'),
                        icon: 'sync-outline' as const,
                      },
                      {
                        label:
                          application.status === 'Rejected'
                            ? mode === 'en'
                              ? en('statusRejected')
                              : ta('statusRejected')
                            : application.status === 'Error'
                              ? mode === 'en'
                                ? en('statusActionNeeded')
                                : ta('statusActionNeeded')
                              : mode === 'en'
                                ? en('statusCompleted')
                                : ta('statusCompleted'),
                        icon: isIssueStatus
                          ? ('alert-circle-outline' as const)
                          : ('checkmark-done-outline' as const),
                      },
                    ].map((step, index) => {
                      const active = index + 1 <= progressStep;
                      const isDanger = index === 2 && isIssueStatus;
                      return (
                        <View
                          key={step.label}
                          style={[
                            styles.stepBox,
                            active && styles.stepBoxActive,
                            isDanger && styles.stepBoxDanger,
                          ]}
                        >
                          <Ionicons
                            name={step.icon}
                            size={18}
                            color={
                              isDanger
                                ? Colors.error
                                : active
                                  ? Colors.primary
                                  : Colors.textSubtle
                            }
                          />
                          <Text
                            style={[
                              styles.stepText,
                              active && styles.stepTextActive,
                              isDanger && styles.stepTextDanger,
                            ]}
                            numberOfLines={2}
                          >
                            {step.label}
                          </Text>
                        </View>
                      );
                    })}
                  </View>

                  {/* Details Grid */}
                  <View style={styles.detailsGrid}>
                    <View style={styles.detailCell}>
                      <Text style={styles.detailLabel}>{t('applicantLabel')}</Text>
                      <Text style={styles.detailValue}>
                        {application.applicant_name || '—'}
                      </Text>
                    </View>
                    <View style={styles.detailCell}>
                      <Text style={styles.detailLabel}>{t('mobileLabel')}</Text>
                      <Text style={styles.detailValue}>{application.mobile || '—'}</Text>
                    </View>
                    <View style={styles.detailCell}>
                      <Text style={styles.detailLabel}>{t('feeLabel')}</Text>
                      <Text style={styles.detailValue}>
                        {formatInr(application.total_amount_inr)}
                      </Text>
                    </View>
                    <View style={styles.detailCell}>
                      <Text style={styles.detailLabel}>{t('lastUpdatedLabel')}</Text>
                      <Text style={styles.detailValueSmall}>
                        {formatTimestamp(application.updated_at)}
                      </Text>
                    </View>
                  </View>

                  {application.payment_status === 'Unpaid' && (
                    <View style={styles.paymentBanner}>
                      <Ionicons name="card-outline" size={18} color={Colors.warningDark} />
                      <Text style={styles.paymentBannerText}>
                        {t('paymentPending')} ({SHOP_INFO.phone})
                      </Text>
                    </View>
                  )}

                  {application.admin_remarks ? (
                    <View style={styles.remarksBox}>
                      <Text style={styles.remarksLabel}>{t('staffRemarks')}</Text>
                      <Text style={styles.remarksText}>{application.admin_remarks}</Text>
                    </View>
                  ) : null}

                  {application.documents && application.documents.length > 0 && (
                    <View style={styles.docsSection}>
                      <Text style={styles.docsTitle}>
                        {t('submittedDocs')} ({application.documents.length})
                      </Text>
                      {application.documents.map((doc) => (
                        <View key={doc.id} style={styles.docRow}>
                          <Ionicons
                            name="document-outline"
                            size={18}
                            color={Colors.primary}
                          />
                          <View style={styles.flex}>
                            <Text style={styles.docName} numberOfLines={1}>
                              {doc.document_label || doc.file_name}
                            </Text>
                            <Text style={styles.docMeta} numberOfLines={1}>
                              {doc.file_name}
                              {doc.file_size_bytes
                                ? ` • ${formatBytes(doc.file_size_bytes)}`
                                : ''}
                            </Text>
                          </View>
                          {doc.download_token ? (
                            <TouchableOpacity
                              onPress={() => void handleOpenDownload(doc.download_token)}
                              style={styles.docDlBtn}
                            >
                              <Ionicons
                                name="download-outline"
                                size={16}
                                color={Colors.primaryDark}
                              />
                            </TouchableOpacity>
                          ) : null}
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            </View>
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
    paddingBottom: Spacing.xxl + 20,
    gap: Spacing.lg,
  },
  formCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
    ...Shadow.card,
  },
  privacyBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  privacyText: {
    flex: 1,
    fontSize: 12.5,
    color: Colors.primaryDark,
    lineHeight: 18,
    fontWeight: '600',
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  input: {
    height: 50,
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  pinInput: {
    letterSpacing: 6,
    fontSize: 18,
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
  submitBtn: {
    height: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: Spacing.xs,
    ...Shadow.floating,
  },
  submitBtnDisabled: {
    opacity: 0.72,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  helpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Spacing.xs,
  },
  helpText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.whatsapp,
  },
  recentSection: {
    gap: Spacing.sm,
  },
  recentTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.textSecondary,
    paddingHorizontal: 2,
  },
  recentList: {
    gap: Spacing.sm,
  },
  recentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  recentTextBlock: {
    flex: 1,
  },
  recentId: {
    fontSize: 13.5,
    fontWeight: '800',
    color: Colors.primaryDark,
    fontFamily: Platform.OS === 'android' ? 'monospace' : 'Courier',
  },
  recentService: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  resultWrap: {
    gap: Spacing.md,
  },
  verifiedBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.successBg,
    borderWidth: 1,
    borderColor: Colors.successBorder,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    gap: Spacing.sm,
  },
  verifiedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.successDark,
  },
  trackAnotherText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  orderCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadow.card,
  },
  orderTop: {
    backgroundColor: Colors.headerBg,
    padding: Spacing.lg,
    gap: 6,
  },
  orderIdCode: {
    fontSize: 12,
    fontWeight: '800',
    color: '#A5B4FC',
    fontFamily: Platform.OS === 'android' ? 'monospace' : 'Courier',
  },
  orderServiceTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 23,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: 4,
  },
  orderBody: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  downloadCard: {
    backgroundColor: Colors.success,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  downloadHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  downloadEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    color: '#D1FAE5',
    textTransform: 'uppercase',
  },
  downloadTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 2,
  },
  downloadBtn: {
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  downloadBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: Colors.successDark,
  },
  downloadHint: {
    fontSize: 11,
    color: '#ECFDF5',
    lineHeight: 16,
  },
  pendingDocBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pendingDocText: {
    flex: 1,
    fontSize: 12.5,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  stepsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  stepBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: 6,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceAlt,
    gap: 4,
  },
  stepBoxActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primaryBorder,
  },
  stepBoxDanger: {
    backgroundColor: Colors.errorBg,
    borderColor: Colors.errorBorder,
  },
  stepText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    textAlign: 'center',
  },
  stepTextActive: {
    color: Colors.primaryDark,
  },
  stepTextDanger: {
    color: Colors.errorDark,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    rowGap: Spacing.md,
  },
  detailCell: {
    width: '50%',
    paddingRight: Spacing.sm,
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 13.5,
    fontWeight: '800',
    color: Colors.text,
  },
  detailValueSmall: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  paymentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.warningBg,
    borderWidth: 1,
    borderColor: Colors.warningBorder,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  paymentBannerText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.warningDark,
  },
  remarksBox: {
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  remarksLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.primary,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  remarksText: {
    fontSize: 13.5,
    color: Colors.text,
    lineHeight: 20,
  },
  docsSection: {
    gap: Spacing.sm,
  },
  docsTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.textMuted,
    textTransform: 'uppercase',
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  docName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  docMeta: {
    fontSize: 11.5,
    color: Colors.textMuted,
    marginTop: 2,
  },
  docDlBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
