import { createNavigationContainerRef } from '@react-navigation/native';

export type RootTabParamList = {
  Services: undefined;
  QuickPrint: undefined;
  Track: undefined;
};

export const navigationRef = createNavigationContainerRef<RootTabParamList>();
