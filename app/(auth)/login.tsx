import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, Text, TextInput, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import { useAppStore } from '../../src/store/useAppStore';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading } = useAppStore();
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Peringatan', 'Mohon isi email dan password.');
      return;
    }
    const success = await login({ email, password });
    if (success) {
      router.replace('/(tabs)');
    }
  };

  return (
    <View style={tw`flex-1 relative justify-center px-6 bg-[#0B1228]`}>
      
      {/* Background Image Premium dengan Overlay */}
      <Image 
        source={{ uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop' }}
        style={tw`absolute inset-0 w-full h-full`}
        resizeMode="cover"
      />
      <View style={tw`absolute inset-0 bg-[#0B1228]/90`} />

      {/* Kontainer Utama (Di atas background) */}
      <View style={tw`relative z-10`}>
        
        {/* LOGO & HEADER */}
        <View style={tw`items-center mb-10`}>
          <Image 
            source={{ uri: 'https://fittracker.devvisartikamovement.org/assets/logo.png' }}
            style={tw`w-24 h-24 rounded-[24px] mb-5 border border-white/20 shadow-lg bg-white/5`}
            resizeMode="cover"
          />
          <Text style={tw`text-4xl font-extrabold text-white tracking-wide`}>Fit Tracker</Text>
          <Text style={tw`text-gray-400 mt-2 text-sm font-medium`}>Silakan masuk ke akun Anda</Text>
        </View>

        {/* INPUT FORM (Glassmorphism Style) */}
        <View style={tw`space-y-4 mb-8`}>
          <View>
            <Text style={tw`text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1`}>Email</Text>
            <TextInput
              style={tw`bg-[#1c2954]/80 border border-white/10 rounded-2xl px-5 py-4 text-sm text-white font-medium`}
              placeholder="contoh@email.com"
              placeholderTextColor="#6b7280"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </View>
          
          <View>
            <Text style={tw`text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1 mt-2`}>Password</Text>
            <TextInput
              style={tw`bg-[#1c2954]/80 border border-white/10 rounded-2xl px-5 py-4 text-sm text-white font-medium`}
              placeholder="Masukkan password"
              placeholderTextColor="#6b7280"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>
        </View>

        {/* TOMBOL LOGIN */}
        <TouchableOpacity
          onPress={handleLogin}
          disabled={isLoading}
          style={tw`bg-[#3b82f6] py-4 rounded-2xl items-center shadow-lg mb-8 flex-row justify-center`}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={tw`text-white font-bold text-base tracking-wide`}>Masuk Sekarang</Text>
          )}
        </TouchableOpacity>

        {/* LINK REGISTER */}
        <View style={tw`flex-row justify-center items-center`}>
          <Text style={tw`text-gray-400 text-sm`}>Belum punya akun? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')} activeOpacity={0.6}>
            <Text style={tw`text-[#3b82f6] font-bold text-sm ml-1`}>Daftar di sini</Text>
          </TouchableOpacity>
        </View>

      </View>
    </View>
  );
}