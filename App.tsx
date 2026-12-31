import React from 'react';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { ShareIntentProvider } from 'expo-share-intent';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from './src/constants/theme';
import { ShareIntentBridge } from './src/context/ShareIntentBridge';
import { LanguageProvider } from './src/i18n/LanguageContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { navigationRef } from './src/navigation/types';

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.primary,
    background: Colors.background,
    card: Colors.surface,
    text: Colors.text,
    border: Colors.border,
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <ShareIntentProvider
        options={{
          resetOnBackground: true,
          scheme: 'shivainternet',
        }}
      >
        <LanguageProvider>
          <NavigationContainer ref={navigationRef} theme={navTheme}>
            <ShareIntentBridge>
              <StatusBar style="light" />
              <RootNavigator />
            </ShareIntentBridge>
          </NavigationContainer>
        </LanguageProvider>
      </ShareIntentProvider>
    </SafeAreaProvider>
  );
}
