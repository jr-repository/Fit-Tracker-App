import { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useAppStore } from '../src/store/useAppStore';
import { View, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  const { token, checkLogin } = useAppStore();
  const [isReady, setIsReady] = useState(false);
  const segments = useSegments();
  const router = useRouter();

  // 1. Saat aplikasi dibuka, cek token secara diam-diam (Auto-Login)
  useEffect(() => {
    const initSession = async () => {
      await checkLogin();
      setIsReady(true);
    };
    initSession();
  }, []);

  // 2. Arahkan user ke layar yang tepat setelah pengecekan selesai
  useEffect(() => {
    if (!isReady) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!token && !inAuthGroup) {
      // Tidak punya sesi, arahkan ke Login
      router.replace('/(auth)/login');
    } else if (token && inAuthGroup) {
      // Sudah login tapi nyasar ke halaman Auth, lempar ke Dashboard
      router.replace('/(tabs)');
    }
  }, [token, isReady, segments]);

  // Tampilkan layar loading biru selagi memeriksa sesi
  if (!isReady) {
    return (
      <View style={{ flex: 1, backgroundColor: '#ffffff', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  // SafeAreaProvider berfungsi untuk mengenali batas takik (notch) di semua HP
  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </SafeAreaProvider>
  );
}