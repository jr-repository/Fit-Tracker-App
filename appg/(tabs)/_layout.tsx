import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#3b82f6', // Warna biru nyala saat tab aktif
        tabBarInactiveTintColor: '#6b7280', // Warna abu-abu redup saat tab tidak aktif
        tabBarStyle: {
          backgroundColor: '#0B1228', // Warna Dark/Navy konsisten dengan seluruh halaman
          borderTopWidth: 1,
          borderTopColor: 'rgba(255, 255, 255, 0.05)', // Garis pembatas transparan/glass effect
          height: 65, // Sedikit ditinggikan agar lebih lega dan premium
          paddingBottom: 10,
          paddingTop: 10,
          elevation: 0, // Menghilangkan bayangan bawaan Android
          shadowOpacity: 0, // Menghilangkan bayangan bawaan iOS
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: 'bold',
          marginTop: 2,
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
  );
}