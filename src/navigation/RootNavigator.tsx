import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { HomeScreen } from '../screens/HomeScreen';
import { QuickPrintScreen } from '../screens/QuickPrintScreen';
import { ServicesScreen } from '../screens/ServicesScreen';
import { TrackOrderScreen } from '../screens/TrackOrderScreen';
import { RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();

const TAB_COLORS = {
  Home: {
    active: '#4F46E5',
    inactive: '#5C5A9E',
    pill: '#EEF2FF',
  },
  Services: {
    active: '#EA580C',
    inactive: '#A8623E',
    pill: '#FFF7ED',
  },
  QuickPrint: {
    active: '#059669',
    inactive: '#3F7D68',
    pill: '#ECFDF5',
  },
  Track: {
    active: '#7C3AED',
    inactive: '#6D5CAE',
    pill: '#F5F3FF',
  },
} as const;

export function RootNavigator() {
  const insets = useSafeAreaInsets();
  const { ta, en, mode } = useLanguage();

  const getTabLabel = (
    key: 'tabHome' | 'tabServices' | 'tabQuickPrint' | 'tabTrack',
  ) => {
    if (mode === 'ta') return ta(key);
    return en(key);
  };

  const bottomPadding = Math.max(insets.bottom, Platform.OS === 'android' ? 10 : 12);

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarInactiveTintColor: '#64748B',
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          height: 68 + bottomPadding,
          paddingTop: 8,
          paddingBottom: bottomPadding,
          shadowColor: '#0F172A',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.06,
          shadowRadius: 12,
          elevation: 8,
        },
        tabBarIconStyle: {
          width: 52,
          height: 32,
          marginBottom: 2,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '800',
          marginTop: 2,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: getTabLabel('tabHome'),
          tabBarAccessibilityLabel: `${ta('tabHome')} / ${en('tabHome')}`,
          tabBarActiveTintColor: TAB_COLORS.Home.active,
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.iconPill,
                focused && { backgroundColor: TAB_COLORS.Home.pill },
              ]}
            >
              <Ionicons
                name={focused ? 'home' : 'home-outline'}
                size={23}
                color={focused ? TAB_COLORS.Home.active : TAB_COLORS.Home.inactive}
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Services"
        component={ServicesScreen}
        options={{
          title: getTabLabel('tabServices'),
          tabBarAccessibilityLabel: `${ta('tabServices')} / ${en('tabServices')}`,
          tabBarActiveTintColor: TAB_COLORS.Services.active,
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.iconPill,
                focused && { backgroundColor: TAB_COLORS.Services.pill },
              ]}
            >
              <Ionicons
                name={focused ? 'grid' : 'grid-outline'}
                size={23}
                color={focused ? TAB_COLORS.Services.active : TAB_COLORS.Services.inactive}
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="QuickPrint"
        component={QuickPrintScreen}
        options={{
          title: getTabLabel('tabQuickPrint'),
          tabBarAccessibilityLabel: `${ta('tabQuickPrint')} / ${en('tabQuickPrint')}`,
          tabBarActiveTintColor: TAB_COLORS.QuickPrint.active,
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.iconPill,
                focused && { backgroundColor: TAB_COLORS.QuickPrint.pill },
              ]}
            >
              <Ionicons
                name={focused ? 'print' : 'print-outline'}
                size={23}
                color={
                  focused ? TAB_COLORS.QuickPrint.active : TAB_COLORS.QuickPrint.inactive
                }
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Track"
        component={TrackOrderScreen}
        options={{
          title: getTabLabel('tabTrack'),
          tabBarAccessibilityLabel: `${ta('tabTrack')} / ${en('tabTrack')}`,
          tabBarActiveTintColor: TAB_COLORS.Track.active,
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.iconPill,
                focused && { backgroundColor: TAB_COLORS.Track.pill },
              ]}
            >
              <Ionicons
                name={focused ? 'locate' : 'search-outline'}
                size={23}
                color={focused ? TAB_COLORS.Track.active : TAB_COLORS.Track.inactive}
              />
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    width: 52,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
