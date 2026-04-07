import { Ionicons } from '@expo/vector-icons';
import { addDays, format, subDays } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Dimensions, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import {
  getPlansForDay,
  hitungBiayaMealPlan,
  hitungKaloriMealPlan,
  hitungKaloriTarget,
  hitungProteinMealPlan,
  hitungProteinTarget,
  hitungTDEE
} from '../../src/lib/calculations';
import { useAppStore } from '../../src/store/useAppStore';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const { user, profile, goal, foods, mealPlans, workoutPlans, dailyProgress, logout } = useAppStore();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  
  // State untuk kontrol tanggal di Dashboard
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Animasi Berkedip (Pulse) untuk tugas yang sedang berjalan
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.4, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true })
      ])
    ).start();
  }, []);

  const safeFoods = foods || [];
  const safeMealPlans = mealPlans || [];
  const safeWorkoutPlans = workoutPlans || [];
  const safeDailyProgress = dailyProgress || [];

  // MENGGUNAKAN ZONA WAKTU LOKAL (WIB/Indonesia)
  const dateStr = format(selectedDate, 'yyyy-MM-dd');
  const dayOfWeek = selectedDate.getDay();
  const isToday = dateStr === format(new Date(), 'yyyy-MM-dd');

  // Ambil semua rencana untuk hari yang dipilih
  const todayPlans = getPlansForDay(dayOfWeek, safeMealPlans, safeWorkoutPlans);
  // Ambil progres check-in untuk tanggal yang dipilih
  const currentProgress = safeDailyProgress.find((d) => d.tanggal === dateStr);

  // Kalkulasi Target Harian (Dari Database)
  const kaloriTarget = profile && goal ? hitungKaloriTarget(profile, goal) : 0;
  const proteinTarget = profile && goal ? hitungProteinTarget(profile, goal) : 0;

  // Kalkulasi Aktual (Berdasarkan Check-in Progres di tanggal terpilih)
  const completedItems = currentProgress?.items?.filter(i => i.selesai) || [];
  
  let consumedKalori = 0;
  let consumedProtein = 0;
  let consumedBiaya = 0;
  let completedWorkouts = 0;

  // Menjumlahkan nutrisi & sesi latihan hanya dari item yang "selesai" (dicentang)
  completedItems.forEach(item => {
    if (item.tipe === 'meal') {
      const plan = safeMealPlans.find(mp => mp.id === item.planId);
      if (plan) {
        consumedKalori += hitungKaloriMealPlan(plan, safeFoods);
        consumedProtein += hitungProteinMealPlan(plan, safeFoods);
        consumedBiaya += hitungBiayaMealPlan(plan, safeFoods);
      }
    } else if (item.tipe === 'workout') {
      completedWorkouts += 1;
    }
  });

  // Hitung total latihan aktif di hari tersebut
  const totalWorkouts = safeWorkoutPlans.filter(wp => wp.ulangiHarian || (wp.hariAktif || []).length === 0 || (wp.hariAktif || []).includes(dayOfWeek)).length;

  // Mencari tugas yang BELUM selesai dan BELUM TERLEWAT
  let missedCount = 0;
  const pendingPlans = todayPlans.filter(p => {
    // 1. Cek apakah sudah selesai dicentang
    const isCompleted = completedItems.some(i => i.planId === p.id && i.tipe === p.tipe);
    if (isCompleted) return false;

    // 2. Cek apakah waktunya sudah terlewat
    if (isToday) {
      const now = new Date();
      const safeWaktu = p.waktu || '00:00';
      const [h, m] = safeWaktu.split(':').map(Number);
      const planEnd = new Date();
      planEnd.setHours(h || 0, (m || 0) + (p.durasiMenit || 0), 0);
      
      if (now > planEnd) {
        missedCount++;
        return false; // Waktu habis (terlewat), jangan ditampilkan sebagai "Tugas Berjalan"
      }
    } else if (selectedDate < new Date(new Date().setHours(0,0,0,0))) {
      missedCount++;
      return false; // Jika melihat hari kemarin, yang belum selesai otomatis terlewat
    }
    return true; // Masuk kriteria tugas berjalan
  });
  
  const nextTasks = pendingPlans.slice(0, 2);

  const formatRupiah = (value: number) => `Rp ${(value || 0).toLocaleString('id-ID')}`;
  const getPercentage = (aktual: number, target: number) => target > 0 ? Math.min((aktual / target) * 100, 100) : 0;

  const handleLogout = async () => {
    Alert.alert(
      "Konfirmasi Logout",
      "Apakah Anda yakin ingin keluar?",
      [
        { text: "Batal", style: "cancel" },
        { 
          text: "Keluar", 
          style: "destructive",
          onPress: async () => {
            setIsLoggingOut(true);
            await logout();
            setIsLoggingOut(false);
            router.replace('/(auth)/login');
          }
        }
      ]
    );
  };

  if (!profile) {
    return (
      <View style={tw`flex-1 items-center justify-center bg-[#0B1228] p-6`}>
        <Ionicons name="apps" size={48} color="#3b82f6" />
        <Text style={tw`text-xl font-bold text-white mt-4 text-center`}>Selamat datang, {user?.name || 'Pengguna'}!</Text>
        <Text style={tw`text-gray-400 text-center mt-2`}>Sistem membutuhkan data profil Anda untuk memulai kalkulasi nutrisi.</Text>
        <TouchableOpacity onPress={() => router.push('/(tabs)/master')} style={tw`mt-8 px-6 py-3 bg-[#3b82f6] rounded-2xl shadow-lg`}>
          <Text style={tw`text-white font-bold`}>Isi Master Data Sekarang</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleLogout} style={tw`mt-6 p-3 bg-red-500/10 border border-red-500/20 rounded-xl`}>
          <Text style={tw`text-red-500 font-bold text-xs`}>Keluar Akun</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={tw`flex-1 bg-[#0B1228]`} contentContainerStyle={tw`p-5 pb-24 pt-14`} showsVerticalScrollIndicator={false}>
      
      {/* HEADER INFO */}
      <View style={tw`flex-row justify-between items-center mb-8`}>
        <View>
          <Text style={tw`text-gray-400 text-sm`}>Hello,</Text>
          <Text style={tw`text-white text-3xl font-extrabold`}>{user?.name?.split(' ')[0] || 'User'}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={tw`w-12 h-12 rounded-full border border-white/10 items-center justify-center bg-[#1c2954] shadow-lg`}>
          <Text style={tw`text-[#3b82f6] font-bold text-lg`}>{(user?.name || 'U').charAt(0).toUpperCase()}</Text>
        </TouchableOpacity>
      </View>

      {/* KONTROL NAVIGASI TANGGAL DINAMIS (Glassmorphism) */}
      <View style={tw`flex-row items-center justify-between bg-white/5 border border-white/10 p-2.5 rounded-[20px] mb-6 backdrop-blur-md`}>
        <TouchableOpacity onPress={() => setSelectedDate(d => subDays(d, 1))} style={tw`p-2 bg-white/5 rounded-lg`}>
          <Ionicons name="chevron-back" size={20} color="#3b82f6" />
        </TouchableOpacity>
        <View style={tw`items-center flex-row`}>
          <Ionicons name="calendar" size={16} color="#9ca3af" style={tw`mr-2`} />
          <Text style={tw`text-sm font-bold text-white`}>
            {format(selectedDate, 'EEEE, d MMM yyyy', { locale: idLocale })}
          </Text>
          {isToday && (
            <View style={tw`bg-[#3b82f6] px-2.5 py-1 rounded-md ml-2`}>
              <Text style={tw`text-[10px] text-white font-bold`}>Today</Text>
            </View>
          )}
        </View>
        <TouchableOpacity onPress={() => setSelectedDate(d => addDays(d, 1))} style={tw`p-2 bg-white/5 rounded-lg`}>
          <Ionicons name="chevron-forward" size={20} color="#3b82f6" />
        </TouchableOpacity>
      </View>

      {/* ANIMASI TUGAS SELANJUTNYA (PIPELINE) - Premium Card */}
      <View style={tw`bg-[#1c2954] rounded-[32px] overflow-hidden mb-8 shadow-xl border border-white/5 relative h-52`}>
        {nextTasks.length > 0 && (
          <Image 
            source={{ uri: nextTasks[0].tipe === 'workout' 
              ? 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800&auto=format&fit=crop'
              : 'https://images.unsplash.com/photo-1490818387583-1b0ba689a074?q=80&w=800&auto=format&fit=crop' 
            }}
            style={tw`absolute inset-0 w-full h-full opacity-30`}
            resizeMode="cover"
          />
        )}
        <View style={tw`absolute inset-0 bg-[#0B1228]/60`} />

        <View style={tw`relative z-10 p-5 h-full justify-between`}>
          <View style={tw`flex-row items-center justify-between`}>
            <View style={tw`bg-white/20 px-3 py-1.5 rounded-full border border-white/10 backdrop-blur-md`}>
              <Text style={tw`text-white text-[10px] font-bold uppercase tracking-wider`}>
                {isToday ? 'Tugas Berjalan' : 'Tugas Belum Selesai'}
              </Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/(tabs)/progres')} style={tw`flex-row items-center`}>
              <Text style={tw`text-xs font-bold text-[#3b82f6] mr-1`}>Lihat Detail</Text>
              <Ionicons name="arrow-forward-circle" size={16} color="#3b82f6" />
            </TouchableOpacity>
          </View>

          {nextTasks.length === 0 ? (
            <View style={tw`items-center py-4`}>
              {missedCount > 0 ? (
                <>
                  <Ionicons name="alert-circle" size={32} color="#f59e0b" />
                  <Text style={tw`text-sm font-bold text-gray-800 mt-2`}>Tidak Ada Tugas Aktif</Text>
                  <Text style={tw`text-xs text-gray-500 text-center`}>Ada {missedCount} tugas yang terlewat dan tidak dikerjakan.</Text>
                </>
              ) : (
                <>
                  <Ionicons name="trophy" size={32} color="#10b981" />
                  <Text style={tw`text-sm font-bold text-gray-800 mt-2`}>Luar Biasa!</Text>
                  <Text style={tw`text-xs text-gray-500 text-center`}>Semua jadwal di tanggal ini sudah diselesaikan.</Text>
                </>
              )}
            </View>
          ) : (
            <View style={tw`flex-row items-center justify-center`}>
              {/* Task 1 (Sekarang) */}
              <View style={tw`items-center flex-1`}>
                <Animated.View style={[tw`w-14 h-14 rounded-2xl items-center justify-center mb-3 shadow-lg border border-white/20 ${nextTasks[0].tipe === 'meal' ? 'bg-[#f59e0b]/80' : 'bg-[#3b82f6]/80'}`, { opacity: isToday ? pulseAnim : 1 }]}>
                  <Ionicons name={nextTasks[0].tipe === 'meal' ? 'restaurant' : 'barbell'} size={28} color="white" />
                </Animated.View>
                <Text style={tw`text-sm font-bold text-white text-center`} numberOfLines={1}>{nextTasks[0].nama}</Text>
                <Text style={tw`text-[11px] font-bold text-[#3b82f6]`}>{nextTasks[0].waktu} WIB</Text>
              </View>

              {/* Panah Transisi */}
              {nextTasks.length > 1 && (
                <View style={tw`flex-row items-center px-2`}>
                  <View style={tw`w-8 h-[1px] bg-white/20`} />
                  <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
                </View>
              )}

              {/* Task 2 (Selanjutnya) */}
              {nextTasks.length > 1 && (
                <View style={tw`items-center flex-1 opacity-60`}>
                  <View style={tw`w-12 h-12 rounded-2xl items-center justify-center mb-3 bg-white/10 border border-white/5`}>
                    <Ionicons name={nextTasks[1].tipe === 'meal' ? 'restaurant' : 'barbell'} size={22} color="#9ca3af" />
                  </View>
                  <Text style={tw`text-xs font-bold text-gray-300 text-center`} numberOfLines={1}>{nextTasks[1].nama}</Text>
                  <Text style={tw`text-[10px] font-bold text-gray-500`}>{nextTasks[1].waktu} WIB</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </View>

      {/* STATUS KONSUMSI & TARGET (BAR PROGRESS) */}
      <View style={tw`bg-[#1c2954] rounded-[24px] p-5 shadow-lg border border-white/5 mb-6`}>
        <Text style={tw`text-sm font-bold text-white mb-5 flex-row items-center`}>
          <Ionicons name="pie-chart" size={16} color="#3b82f6" /> Pencapaian Nutrisi Aktual
        </Text>
        
        {/* Kalori */}
        <View style={tw`mb-5`}>
          <View style={tw`flex-row justify-between mb-2`}>
            <Text style={tw`text-xs font-medium text-gray-400`}>Kalori Masuk</Text>
            <Text style={tw`text-xs font-bold ${consumedKalori > kaloriTarget ? 'text-[#f87171]' : 'text-white'}`}>
              {Math.round(consumedKalori)} <Text style={tw`text-gray-500 font-normal`}>/ {kaloriTarget} kcal</Text>
            </Text>
          </View>
          <View style={tw`w-full h-2.5 bg-[#0B1228] rounded-full overflow-hidden border border-white/5`}>
            <View style={[tw`h-full rounded-full ${consumedKalori > kaloriTarget ? 'bg-[#f87171]' : 'bg-[#f59e0b]'}`, { width: `${getPercentage(consumedKalori, kaloriTarget)}%` }]} />
          </View>
        </View>

        {/* Protein */}
        <View>
          <View style={tw`flex-row justify-between mb-2`}>
            <Text style={tw`text-xs font-medium text-gray-400`}>Protein Masuk</Text>
            <Text style={tw`text-xs font-bold text-white`}>
              {Math.round(consumedProtein)} <Text style={tw`text-gray-500 font-normal`}>/ {proteinTarget} g</Text>
            </Text>
          </View>
          <View style={tw`w-full h-2.5 bg-[#0B1228] rounded-full overflow-hidden border border-white/5`}>
            <View style={[tw`h-full rounded-full bg-[#3b82f6]`, { width: `${getPercentage(consumedProtein, proteinTarget)}%` }]} />
          </View>
        </View>
      </View>

      {/* STATISTIK TAMBAHAN BERDASARKAN DATABASE */}
      <View style={tw`flex-row flex-wrap justify-between mb-6`}>
        <View style={tw`w-[48%] bg-[#1c2954] p-4 rounded-[24px] shadow-lg border border-white/5`}>
          <View style={tw`flex-row items-center gap-2 mb-3`}>
            <View style={tw`bg-[#4ade80]/20 p-2 rounded-xl`}><Ionicons name="barbell" size={18} color="#4ade80" /></View>
            <Text style={tw`text-[10px] font-bold text-gray-400 uppercase tracking-wide`}>Latihan</Text>
          </View>
          <Text style={tw`text-2xl font-black text-white`}>{completedWorkouts} <Text style={tw`text-sm font-normal text-gray-500`}>/ {totalWorkouts}</Text></Text>
          <Text style={tw`text-[9px] text-gray-400 mt-1`}>Selesai hari ini</Text>
        </View>

        <View style={tw`w-[48%] bg-[#1c2954] p-4 rounded-[24px] shadow-lg border border-white/5`}>
          <View style={tw`flex-row items-center gap-2 mb-3`}>
            <View style={tw`bg-[#f59e0b]/20 p-2 rounded-xl`}><Ionicons name="cash" size={18} color="#f59e0b" /></View>
            <Text style={tw`text-[10px] font-bold text-gray-400 uppercase tracking-wide`}>Biaya</Text>
          </View>
          <Text style={tw`text-lg font-black text-white`} adjustsFontSizeToFit numberOfLines={1}>{formatRupiah(consumedBiaya)}</Text>
          <Text style={tw`text-[9px] text-gray-400 mt-1`}>Pengeluaran aktual</Text>
        </View>
      </View>

      {/* Info Tubuh Statis Berdasarkan Goal Saat Ini */}
      <View style={tw`bg-[#1c2954] p-5 rounded-[24px] shadow-lg border border-white/5 mb-6`}>
        <View style={tw`flex-row items-center justify-between mb-4`}>
          <View style={tw`flex-row items-center gap-2`}>
            <Ionicons name="body" size={20} color="#3b82f6" />
            <Text style={tw`font-bold text-white text-base`}>Info Fisik</Text>
          </View>
          <View style={tw`bg-[#3b82f6]/20 px-2.5 py-1 rounded-md`}>
            <Text style={tw`text-[10px] text-[#3b82f6] font-bold uppercase`}>{goal?.tipe}</Text>
          </View>
        </View>
        
        <View style={tw`flex-row justify-between items-center border-b border-white/5 py-3`}>
          <Text style={tw`text-xs text-gray-400 font-medium`}>Berat Aktual</Text>
          <Text style={tw`text-sm font-bold text-white`}>{profile.beratBadan} kg</Text>
        </View>
        <View style={tw`flex-row justify-between items-center border-b border-white/5 py-3`}>
          <Text style={tw`text-xs text-gray-400 font-medium`}>Target Berat</Text>
          <Text style={tw`text-sm font-bold text-[#4ade80]`}>{goal?.beratTarget || 0} kg</Text>
        </View>
        <View style={tw`flex-row justify-between items-center border-b border-white/5 py-3`}>
          <Text style={tw`text-xs text-gray-400 font-medium`}>TDEE Harian</Text>
          <Text style={tw`text-sm font-bold text-white`}>{hitungTDEE(profile)} kcal</Text>
        </View>
        <View style={tw`flex-row justify-between items-center pt-3`}>
          <Text style={tw`text-xs text-gray-400 font-medium`}>Batas Waktu</Text>
          <Text style={tw`text-xs font-bold text-[#f59e0b]`}>{goal?.tanggalSelesai}</Text>
        </View>
      </View>
      
    </ScrollView>
  );
}