import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import { useAppStore } from '../../src/store/useAppStore';

export default function RegisterScreen() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const { register, isLoading } = useAppStore();
  const router = useRouter();

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.phone || !form.password) {
      Alert.alert('Peringatan', 'Semua kolom wajib diisi.');
      return;
    }
    const success = await register(form);
    if (success) {
      router.back(); // Kembali ke halaman login jika sukses
    }
  };

  return (
    <View style={tw`flex-1 relative bg-[#0B1228]`}>
      
      {/* Background Image Premium dengan Overlay (Sama seperti Login) */}
      <Image 
        source={{ uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop' }}
        style={tw`absolute inset-0 w-full h-full`}
        resizeMode="cover"
      />
      <View style={tw`absolute inset-0 bg-[#0B1228]/90`} />

      {/* Kontainer Scroll (Di atas background) */}
      <ScrollView contentContainerStyle={tw`flex-grow justify-center px-6 py-12 relative z-10`} showsVerticalScrollIndicator={false}>
        
        {/* HEADER */}
        <View style={tw`mb-10 items-center`}>
          <Text style={tw`text-4xl font-extrabold text-white mb-2 tracking-wide`}>Buat Akun</Text>
          <Text style={tw`text-gray-400 text-sm font-medium text-center`}>Mulai perjalanan sehatmu bersama Fit Tracker.</Text>
        </View>

        {/* INPUT FORM (Glassmorphism Style) */}
        <View style={tw`space-y-4 mb-8`}>
          <View>
            <Text style={tw`text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1`}>Nama Lengkap</Text>
            <TextInput
              style={tw`bg-[#1c2954]/80 border border-white/10 rounded-2xl px-5 py-4 text-sm text-white font-medium`}
              placeholder="John Doe"
              placeholderTextColor="#6b7280"
              value={form.name}
              onChangeText={(t) => setForm({ ...form, name: t })}
            />
          </View>
          
          <View style={tw`mt-4`}>
            <Text style={tw`text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1`}>Email</Text>
            <TextInput
              style={tw`bg-[#1c2954]/80 border border-white/10 rounded-2xl px-5 py-4 text-sm text-white font-medium`}
              placeholder="contoh@email.com"
              placeholderTextColor="#6b7280"
              autoCapitalize="none"
              keyboardType="email-address"
              value={form.email}
              onChangeText={(t) => setForm({ ...form, email: t })}
            />
          </View>
          
          <View style={tw`mt-4`}>
            <Text style={tw`text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1`}>Nomor HP</Text>
            <TextInput
              style={tw`bg-[#1c2954]/80 border border-white/10 rounded-2xl px-5 py-4 text-sm text-white font-medium`}
              placeholder="08123456789"
              placeholderTextColor="#6b7280"
              keyboardType="phone-pad"
              value={form.phone}
              onChangeText={(t) => setForm({ ...form, phone: t })}
            />
          </View>
          
          <View style={tw`mt-4`}>
            <Text style={tw`text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1`}>Password</Text>
            <TextInput
              style={tw`bg-[#1c2954]/80 border border-white/10 rounded-2xl px-5 py-4 text-sm text-white font-medium`}
              placeholder="Minimal 6 karakter"
              placeholderTextColor="#6b7280"
              secureTextEntry
              value={form.password}
              onChangeText={(t) => setForm({ ...form, password: t })}
            />
          </View>
        </View>

        {/* TOMBOL REGISTER */}
        <TouchableOpacity
          onPress={handleRegister}
          disabled={isLoading}
          style={tw`bg-[#3b82f6] py-4 rounded-2xl items-center shadow-lg mb-8 flex-row justify-center`}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={tw`text-white font-bold text-base tracking-wide`}>Daftar Sekarang</Text>
          )}
        </TouchableOpacity>

        {/* LINK LOGIN */}
        <View style={tw`flex-row justify-center items-center`}>
          <Text style={tw`text-gray-400 text-sm`}>Sudah punya akun? </Text>
          <TouchableOpacity onPress={() => router.back()} activeOpacity={0.6}>
            <Text style={tw`text-[#3b82f6] font-bold text-sm ml-1`}>Masuk</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}