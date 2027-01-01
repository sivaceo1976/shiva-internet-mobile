import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '../constants/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { LanguageMode } from '../i18n/translations';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  showBrand?: boolean;
}

const MODE_LABELS: Record<LanguageMode, string> = {
  both: 'த + EN',
  ta: 'தமிழ்',
  en: 'EN',
};

export function AppHeader({ title, subtitle, showBrand = false }: AppHeaderProps) {
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const { mode, cycleMode } = useLanguage();

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, Spacing.md) + Spacing.sm }]}>
      {isFocused && <StatusBar style="light" />}
      <View style={styles.row}>
        <View style={styles.left}>
          {showBrand && (
            <Image
              source={require('../../assets/icon.png')}
              style={styles.brandMark}
              resizeMode="contain"
              accessibilityLabel="Shiva Internet logo"
            />
          )}
          <View style={styles.titleBlock}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={styles.subtitle} numberOfLines={2}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Switch language mode"
          onPress={cycleMode}
          activeOpacity={0.8}
          style={styles.langPill}
        >
          <Ionicons name="language-outline" size={14} color={Colors.primaryBorder} />
          <Text style={styles.langText}>{MODE_LABELS[mode]}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.headerBg,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  brandMark: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: Colors.headerText,
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.headerSubtext,
    marginTop: 2,
    lineHeight: 16,
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(79, 70, 229, 0.28)',
    borderWidth: 1,
    borderColor: 'rgba(165, 180, 252, 0.45)',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: Radius.full,
  },
  langText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E0E7FF',
  },
});
