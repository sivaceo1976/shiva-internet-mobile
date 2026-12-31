import React from 'react';
import { Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { QuickPrintScreen } from '../screens/QuickPrintScreen';
import { ServicesScreen } from '../screens/ServicesScreen';
import { TrackOrderScreen } from '../screens/TrackOrderScreen';
import { RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();

export function RootNavigator() {
  const insets = useSafeAreaInsets();
  const { ta, en, mode } = useLanguage();

  const getTabLabel = (key: 'tabServices' | 'tabQuickPrint' | 'tabTrack') => {
    if (mode === 'en') return en(key);
    if (mode === 'ta') return ta(key);
    return en(key);
  };

  const bottomPadding = Math.max(insets.bottom, Platform.OS === 'android' ? 8 : 10);

  return (
    <Tab.Navigator
      initialRouteName="Services"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          height: 58 + bottomPadding,
          paddingTop: 6,
          paddingBottom: bottomPadding,
        },
        tabBarLabelStyle: {
          fontSize: 11.5,
          fontWeight: '700',
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'grid-outline';
          if (route.name === 'Services') {
            iconName = focused ? 'grid' : 'grid-outline';
          } else if (route.name === 'QuickPrint') {
            iconName = focused ? 'print' : 'print-outline';
          } else if (route.name === 'Track') {
            iconName = focused ? 'shield-checkmark' : 'shield-checkmark-outline';
          }
          return <Ionicons name={iconName} size={focused ? size : size - 1} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Services"
        component={ServicesScreen}
        options={{
          title: getTabLabel('tabServices'),
          tabBarAccessibilityLabel: `${ta('tabServices')} / ${en('tabServices')}`,
        }}
      />
      <Tab.Screen
        name="QuickPrint"
        component={QuickPrintScreen}
        options={{
          title: getTabLabel('tabQuickPrint'),
          tabBarAccessibilityLabel: `${ta('tabQuickPrint')} / ${en('tabQuickPrint')}`,
        }}
      />
      <Tab.Screen
        name="Track"
        component={TrackOrderScreen}
        options={{
          title: getTabLabel('tabTrack'),
          tabBarAccessibilityLabel: `${ta('tabTrack')} / ${en('tabTrack')}`,
        }}
      />
    </Tab.Navigator>
  );
}
