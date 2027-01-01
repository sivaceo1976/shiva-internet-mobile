import { createNavigationContainerRef } from '@react-navigation/native';

export type RootTabParamList = {
  Home: undefined;
  Services: undefined;
  QuickPrint: undefined;
  Track: undefined;
};

export const navigationRef = createNavigationContainerRef<RootTabParamList>();
