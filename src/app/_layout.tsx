import '../global.css';

import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono/500Medium';
import { FugazOne_400Regular } from '@expo-google-fonts/fugaz-one/400Regular';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AppProvider } from '@/components/app-store';
import { ToastHost } from '@/components/toast';
import { queryClient } from '@/lib/queries';

SplashScreen.preventAutoHideAsync();

// 바텀시트 라우트: 뒤 화면이 비치고, 올라오는 동작은 Sheet 가 직접 함
const SHEET = {
  presentation: 'containedTransparentModal',
  animation: 'none',
  gestureEnabled: false,
  contentStyle: { backgroundColor: 'transparent' },
} as const;

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    'Freesentation-Regular': require('@/assets/fonts/Freesentation-4Regular.ttf'),
    'Freesentation-Medium': require('@/assets/fonts/Freesentation-5Medium.ttf'),
    'Freesentation-SemiBold': require('@/assets/fonts/Freesentation-6SemiBold.ttf'),
    'JetBrainsMono-Medium': JetBrainsMono_500Medium,
    'FugazOne-Regular': FugazOne_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#111418' }}>
      <StatusBar style="light" />
      <QueryClientProvider client={queryClient}>
        <AppProvider>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#111418' } }}>
            {/* 피드 진입 후 스와이프로 온보딩/로그인에 돌아가지 않게 */}
            <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="upload" options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="login-sheet" options={SHEET} />
            <Stack.Screen name="report" options={SHEET} />
            <Stack.Screen name="settings/interest-cars" options={SHEET} />
          </Stack>
          <ToastHost />
        </AppProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
