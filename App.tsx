import { useEffect } from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DebtProvider } from './src/context/DebtContext';
import BottomTabNavigator from './src/navigation/BottomTabNavigator';
import { COLORS } from './src/constants/theme';
import { RootTabParamList } from './src/types';

export const navigationRef = createNavigationContainerRef<RootTabParamList>();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowAlert: true,
  }),
});

export default function App() {
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(() => {
      if (navigationRef.isReady()) {
        navigationRef.navigate('Debts');
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <DebtProvider>
        <NavigationContainer ref={navigationRef}>
          <StatusBar style="light" backgroundColor={COLORS.bg} />
          <BottomTabNavigator />
        </NavigationContainer>
      </DebtProvider>
    </SafeAreaProvider>
  );
}
