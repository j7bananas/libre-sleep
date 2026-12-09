import { useEffect } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import {
  Fraunces_300Light,
  Fraunces_400Regular,
  Fraunces_400Regular_Italic,
  Fraunces_600SemiBold,
} from '@expo-google-fonts/fraunces';
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';
import { C } from '@/theme';
import { AppProvider } from '@/store';
import { ToastProvider } from '@/ui';
import { TourProvider } from '@/tour';
import { NameModal } from '@/NameModal';
import { NotificationBridge } from '@/NotificationBridge';
import { initNotifications } from '@/notifications';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Fraunces_300Light,
    Fraunces_400Regular,
    Fraunces_400Regular_Italic,
    Fraunces_600SemiBold,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });

  useEffect(() => {
    initNotifications();
  }, []);

  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: C.ink }} />;

  return (
    <SafeAreaProvider>
      <AppProvider>
        <ToastProvider>
          <TourProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: C.ink },
                animation: 'fade',
              }}
            >
              <Stack.Screen name="(tabs)" />
            </Stack>
            <NameModal />
            <NotificationBridge />
          </TourProvider>
        </ToastProvider>
      </AppProvider>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
