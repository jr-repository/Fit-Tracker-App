import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  // Mengambil dimensi area aman dari HP pengguna
  const insets = useSafeAreaInsets();

  return (
    // MENCEGAH TABRAKAN ATAS: Bungkus dengan View dan dorong ke bawah sejauh ukuran notch/kamera HP
    <View style={{ flex: 1, backgroundColor: '#f9fafb', paddingTop: insets.top }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#3b82f6',
          tabBarInactiveTintColor: '#9ca3af',
          
          // MENCEGAH TABRAKAN BAWAH: Mendorong Bottom Menu ke atas Navigation Bar HP
          tabBarStyle: {
            backgroundColor: '#ffffff',
            borderTopWidth: 1,
            borderTopColor: '#f3f4f6',
            height: 60 + insets.bottom, 
            paddingBottom: insets.bottom > 0 ? insets.bottom : 10,
            paddingTop: 5,
          },
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: 'bold',
          }
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Dashboard',
            tabBarIcon: ({ color }) => <Ionicons name="home" size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="progres"
          options={{
            title: 'Progres',
            tabBarIcon: ({ color }) => <Ionicons name="checkbox" size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="master"
          options={{
            title: 'Master',
            tabBarIcon: ({ color }) => <Ionicons name="server" size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="keuangan"
          options={{
            title: 'Keuangan',
            tabBarIcon: ({ color }) => <Ionicons name="wallet" size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="akun"
          options={{
            title: 'Akun',
            tabBarIcon: ({ color }) => <Ionicons name="person" size={24} color={color} />,
          }}
        />
      </Tabs>
    </View>
  );
}