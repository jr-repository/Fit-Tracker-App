import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import { useAppStore } from '../../src/store/useAppStore';

export default function AkunScreen() {
  const { user, profile, logout } = useAppStore();
  const router = useRouter();
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const handleLogout = async () => {
    Alert.alert(
      "Konfirmasi Keluar",
      "Apakah Anda yakin ingin keluar dari akun ini?",
      [
        { text: "Batal", style: "cancel" },
        { 
          text: "Keluar", 
          style: "destructive",
          onPress: async () => {
            await logout();
            router.replace('/(auth)/login');
          }
        }
      ]
    );
  };

  const faqs = [
    { 
      q: "Bagaimana cara kerja aplikasi ini?", 
      a: "Fit Tracker menggunakan data profil dan tujuan fisik Anda (Tinggi, Berat, Umur, Target) untuk menghitung kebutuhan kalori dan protein harian. Jadwal makan dan latihan yang Anda atur akan terhubung langsung ke pencapaian harian Anda." 
    },
    { 
      q: "Bagaimana cara menghitung biaya makanan?", 
      a: "Saat Anda mendaftarkan makanan di menu 'Master Data', isi harga per 100 gram. Aplikasi otomatis akan mengkalikan harga tersebut dengan porsi (gram) yang Anda masukkan di Jadwal Makan." 
    },
    { 
      q: "Apakah data saya aman?", 
      a: "Tentu! Data Anda tersimpan aman di Database (MySQL) dengan sistem autentikasi. Data satu pengguna tidak akan pernah tercampur dengan pengguna lainnya." 
    }
  ];

  return (
    <View style={tw`flex-1 bg-[#0B1228]`}>
      <ScrollView style={tw`flex-1`} contentContainerStyle={tw`pb-24`} showsVerticalScrollIndicator={false}>
        
        {/* ==========================================
            HEADER & PROFILE SECTION 
            Menggunakan Image Background + Glassmorphism
        =========================================== */}
        <View style={tw`relative pt-14 pb-8 px-5 rounded-b-[40px] overflow-hidden shadow-lg mb-6`}>
          {/* Background Image Premium */}
          <Image 
            source={{ uri: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=800&auto=format&fit=crop' }}
            style={tw`absolute inset-0 w-full h-full rounded-b-[40px]`}
            resizeMode="cover"
          />
          {/* Overlay Dark/Navy */}
          <View style={tw`absolute inset-0 bg-[#0B1228]/85 rounded-b-[40px]`} />

          <View style={tw`relative z-10 flex-row items-center mb-8`}>
            <View style={tw`w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mr-4 backdrop-blur-md border border-white/20`}>
              <Ionicons name="person" size={28} color="#3b82f6" />
            </View>
            <View>
              <Text style={tw`text-3xl font-extrabold text-white`}>Akun</Text>
              <Text style={tw`text-sm text-gray-300 mt-0.5`}>Kelola Informasi & Panduan</Text>
            </View>
          </View>

          {/* KARTU INFORMASI USER (Di dalam header agar lebih menyatu) */}
          <View style={tw`relative z-10 bg-white/5 border border-white/10 rounded-[24px] p-5 backdrop-blur-md flex-row items-center`}>
            {/* Avatar Dynamic */}
            <View style={tw`w-16 h-16 bg-[#3b82f6] rounded-full items-center justify-center mr-4 border-2 border-white/20 shadow-lg`}>
              <Text style={tw`text-white font-extrabold text-2xl`}>{(user?.name || 'U').charAt(0).toUpperCase()}</Text>
            </View>
            <View style={tw`flex-1`}>
              <Text style={tw`text-xl font-bold text-white mb-0.5`} numberOfLines={1}>{user?.name || 'Nama Tidak Diketahui'}</Text>
              <Text style={tw`text-xs text-gray-400 mb-2`}>{user?.email || 'email@domain.com'}</Text>
              <View style={tw`flex-row items-center bg-black/20 self-start px-2.5 py-1 rounded-md`}>
                <Ionicons name="call" size={12} color="#3b82f6" />
                <Text style={tw`text-[10px] text-gray-300 ml-1.5 font-medium`}>{user?.phone || 'No HP Belum Diatur'}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={tw`px-5 gap-6`}>

        {/* FAQ (AKORDION) */}
          <View style={tw`bg-[#1c2954] rounded-[24px] p-5 shadow-lg border border-white/5`}>
            <View style={tw`flex-row items-center mb-5 gap-2`}>
              <View style={tw`bg-[#3b82f6]/20 p-2 rounded-xl`}>
                <Ionicons name="help-circle" size={20} color="#3b82f6" />
              </View>
              <Text style={tw`text-base font-bold text-white`}>Tanya Jawab (FAQ)</Text>
            </View>
            
            <View style={tw`bg-[#0B1228] rounded-2xl p-2 border border-white/5`}>
              {faqs.map((faq, index) => (
                <TouchableOpacity 
                  key={index} 
                  onPress={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  style={tw`border-b border-white/10 py-4 px-3 last:border-0`}
                  activeOpacity={0.7}
                >
                  <View style={tw`flex-row justify-between items-center`}>
                    <Text style={tw`text-sm font-bold text-gray-200 flex-1 pr-4`}>{faq.q}</Text>
                    <View style={tw`bg-white/5 p-1.5 rounded-full`}>
                      <Ionicons name={expandedFaq === index ? "chevron-up" : "chevron-down"} size={16} color="#3b82f6" />
                    </View>
                  </View>
                  {expandedFaq === index && (
                    <View style={tw`mt-3 bg-[#1c2954]/50 p-3 rounded-xl`}>
                      <Text style={tw`text-xs text-gray-400 leading-5`}>{faq.a}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* PANDUAN & TIPS */}
          <View style={tw`bg-[#1c2954] rounded-[24px] p-5 shadow-lg border border-white/5`}>
            <View style={tw`flex-row items-center mb-5 gap-2`}>
              <View style={tw`bg-[#f59e0b]/20 p-2 rounded-xl`}>
                <Ionicons name="bulb" size={20} color="#f59e0b" />
              </View>
              <Text style={tw`text-base font-bold text-white`}>Tips Kebugaran</Text>
            </View>
            
            <View style={tw`mb-4 flex-row`}>
              <View style={tw`w-2 h-2 rounded-full bg-[#3b82f6] mt-1.5 mr-3`} />
              <Text style={tw`text-sm text-gray-300 leading-5 flex-1`}>Selalu perbarui berat aktual Anda di menu <Text style={tw`font-bold text-white`}>Master Data - Profil</Text> setiap minggu agar target kalori tetap akurat.</Text>
            </View>
            <View style={tw`mb-4 flex-row`}>
              <View style={tw`w-2 h-2 rounded-full bg-[#3b82f6] mt-1.5 mr-3`} />
              <Text style={tw`text-sm text-gray-300 leading-5 flex-1`}>Nyalakan <Text style={tw`font-bold text-white`}>Notifikasi WhatsApp</Text> di menu Progres Harian agar Anda tidak melewatkan jadwal penting.</Text>
            </View>
            <View style={tw`flex-row`}>
              <View style={tw`w-2 h-2 rounded-full bg-[#3b82f6] mt-1.5 mr-3`} />
              <Text style={tw`text-sm text-gray-300 leading-5 flex-1`}>Gunakan fitur <Text style={tw`font-bold text-white`}>Keuangan</Text> untuk merencanakan belanja bahan makanan mingguan Anda.</Text>
            </View>
          </View>

          {/* TOMBOL LOGOUT */}
          <TouchableOpacity 
            onPress={handleLogout} 
            style={tw`bg-[#f87171]/10 py-4 rounded-[20px] items-center flex-row justify-center border border-[#f87171]/30 shadow-lg mt-2`}
            activeOpacity={0.7}
          >
            <Ionicons name="log-out" size={22} color="#f87171" style={tw`mr-2`} />
            <Text style={tw`text-[#f87171] font-bold text-base tracking-wide`}>Keluar dari Aplikasi</Text>
          </TouchableOpacity>

          {/* FOOTER APP VERSION */}
          <View style={tw`items-center mt-6 mb-4`}>
            <View style={tw`w-12 h-1 bg-white/10 rounded-full mb-3`} />
            <Text style={tw`text-gray-500 text-[10px] uppercase tracking-widest font-bold`}>Fit Tracker Mobile v1.0.0</Text>
          </View>

        </View>
      </ScrollView>
    </View>
  );
}