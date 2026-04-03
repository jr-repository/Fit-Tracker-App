import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAppStore } from '../src/store/useAppStore';

export default function RootLayout() {
  const { token, checkLogin } = useAppStore();
  const segments = useSegments();
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      await checkLogin();
      setIsReady(true);
    };
    initAuth();
  }, []);

  useEffect(() => {
    if (!isReady) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inTabsGroup = segments[0] === '(tabs)';

    if (!token && !inAuthGroup) {
      // Jika tidak ada token dan mencoba akses tab, lempar ke login
      router.replace('/(auth)/login');
    } else if (token && inAuthGroup) {
      // Jika ada token dan mencoba akses login, lempar ke dashboard
      router.replace('/(tabs)');
    } else if (token && !inTabsGroup && !inAuthGroup) {
        // Redirection awal jika path kosong
        router.replace('/(tabs)');
    }
  }, [token, segments, isReady]);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}