import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Dimensions, Image, ScrollView, Text, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit'; // Menggunakan LineChart untuk UI modern
import tw from 'twrnc';
import { formatRupiah, hitungBiayaMealPlan } from '../../src/lib/calculations';
import { useAppStore } from '../../src/store/useAppStore';

const screenWidth = Dimensions.get('window').width;

export default function KeuanganScreen() {
  const { foods, mealPlans } = useAppStore();

  // LOGIKA PELINDUNG (DIPERTAHANKAN 100%)
  const safeMealPlans = mealPlans || [];
  const safeFoods = foods || [];

  const perMeal = safeMealPlans.map((mp) => ({
    nama: mp.nama || 'Tanpa Nama',
    biaya: hitungBiayaMealPlan(mp, safeFoods),
  }));

  const biayaHarian = perMeal.reduce((t, m) => t + m.biaya, 0);
  const biayaBulanan = biayaHarian * 30;
  const biayaTahunan = biayaHarian * 365;

  // PELINDUNG CHART: LineChart butuh minimal 2 titik data agar tidak crash.
  // Dan mengambil kata pertama agar rapi di layar (misal: "Makan Pagi" -> "Makan")
  const safeLabels = perMeal.length > 1 
    ? perMeal.map(m => (m.nama || '').split(' ')[0]) 
    : perMeal.length === 1 ? ['Start', (perMeal[0].nama || '').split(' ')[0]] : ['01', '02'];
  
  const safeData = perMeal.length > 1 
    ? perMeal.map(m => m.biaya) 
    : perMeal.length === 1 ? [0, perMeal[0].biaya] : [0, 0];

  const chartData = {
    labels: safeLabels,
    datasets: [{ data: safeData }]
  };

  return (
    <View style={tw`flex-1 bg-[#0B1228]`}>
      <ScrollView style={tw`flex-1`} contentContainerStyle={tw`pb-24`} showsVerticalScrollIndicator={false}>
        
        {/* ==========================================
            TOP SECTION (Header & Balance Combined) 
            Background image membungkus sampai batas ini
        =========================================== */}
        <View style={tw`relative pt-14 pb-12 px-6 rounded-b-[40px] shadow-lg z-10`}>
          {/* Background Image Full Cover */}
          <Image 
            source={{ uri: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=800&auto=format&fit=crop' }}
            style={tw`absolute inset-0 w-full h-full rounded-b-[40px]`}
            resizeMode="cover"
          />
          {/* Overlay Dark/Navy */}
          <View style={tw`absolute inset-0 bg-[#0B1228]/85 rounded-b-[40px]`} />

          {/* Title Header */}
          <View style={tw`relative z-10 flex-row items-center mb-10`}>
            <View style={tw`w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mr-4 backdrop-blur-md border border-white/20`}>
              <Ionicons name="wallet" size={28} color="#3b82f6" />
            </View>
            <View>
              <Text style={tw`text-3xl font-extrabold text-white`}>Finance</Text>
              <Text style={tw`text-sm text-gray-300 mt-0.5`}>Estimasi Biaya Nutrisi Diet</Text>
            </View>
          </View>

          {/* Balance Numbers & Arrows */}
          <View style={tw`relative z-10 items-center mb-2`}>
            <Text style={tw`text-white text-4xl font-extrabold tracking-wider`}>
              {formatRupiah(biayaBulanan)}
            </Text>
            <Text style={tw`text-gray-400 text-xs mt-1`}>Estimasi Biaya Bulanan</Text>

            <View style={tw`flex-row justify-between w-full mt-8 px-2`}>
              {/* Arrow Up (Daily) */}
              <View style={tw`flex-row items-center gap-3`}>
                <View style={tw`w-8 h-8 rounded-full border border-white/20 items-center justify-center bg-white/5`}>
                  <Ionicons name="arrow-up" size={16} color="#3b82f6" />
                </View>
                <View>
                  <Text style={tw`text-white font-bold text-sm`}>{formatRupiah(biayaHarian)}</Text>
                  <Text style={tw`text-gray-400 text-[10px]`}>Per Hari</Text>
                </View>
              </View>

              {/* Arrow Down (Yearly) */}
              <View style={tw`flex-row items-center gap-3`}>
                <View style={tw`w-8 h-8 rounded-full border border-white/20 items-center justify-center bg-white/5`}>
                  <Ionicons name="arrow-down" size={16} color="#9ca3af" />
                </View>
                <View>
                  <Text style={tw`text-white font-bold text-sm`}>{formatRupiah(biayaTahunan)}</Text>
                  <Text style={tw`text-gray-400 text-[10px]`}>Per Tahun</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* ==========================================
            BOTTOM SECTION (Chart & List Container) 
        =========================================== */}
        <View style={tw`bg-[#1c2954] rounded-[32px] pt-6 pb-6 mx-4 mt-6 shadow-xl border border-white/5`}>
          
          {/* Chart Component (UI Modern) */}
          <LineChart
            data={chartData}
            width={screenWidth - 32} // Mengikuti lebar layar dipotong margin horizontal (mx-4 = 16*2 = 32)
            height={220}
            yAxisLabel=""
            yAxisSuffix=""
            withInnerLines={false}
            withOuterLines={false}
            bezier 
            chartConfig={{
              backgroundColor: '#1c2954',
              backgroundGradientFrom: '#1c2954',
              backgroundGradientTo: '#1c2954',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(156, 163, 175, ${opacity})`,
              style: { borderRadius: 16 },
              propsForDots: {
                r: "5",
                strokeWidth: "2",
                stroke: "#1c2954",
              },
              propsForBackgroundLines: {
                strokeWidth: 0
              }
            }}
            style={{ 
              paddingRight: 25, // Menambahkan padding kanan agar titik terakhir tidak terpotong tepi layar
            }}
            formatYLabel={(val) => {
               // Mempersingkat ribuan (misal 15000 jadi 15k)
               const num = parseInt(val);
               return num >= 1000 ? `${(num/1000).toFixed(0)}k` : val;
            }}
          />

          {/* Rincian Jadwal List */}
          <View style={tw`px-6 mt-8`}>
            <View style={tw`flex-row items-center justify-between mb-4`}>
              <Text style={tw`text-lg font-bold text-white`}>Rincian Jadwal</Text>
            </View>
            
            {perMeal.length === 0 ? (
              <View style={tw`items-center py-6`}>
                <Text style={tw`text-sm text-gray-500 text-center`}>Belum ada data nutrisi.{'\n'}Tambahkan di Master Data.</Text>
              </View>
            ) : (
              <View style={tw`gap-4`}>
                {perMeal.map((m, i) => (
                  <View key={i} style={tw`flex-row justify-between items-center py-3 border-b border-white/5`}>
                    <View style={tw`flex-row items-center gap-4`}>
                      <View style={tw`w-12 h-12 rounded-2xl bg-[#3b82f6]/10 items-center justify-center`}>
                        <Ionicons name="fast-food" size={24} color="#3b82f6" />
                      </View>
                      <View>
                        <Text style={tw`text-white font-bold text-base mb-0.5`}>{m.nama}</Text>
                        <Text style={tw`text-gray-400 text-xs`}>Nutrisi Harian</Text>
                      </View>
                    </View>
                    <Text style={tw`text-white font-black text-sm`}>
                      {formatRupiah(m.biaya)}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

      </ScrollView>
    </View>
  );
}