import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View, ScrollView } from 'react-native';
import tw from 'twrnc';
import { hitungBeratIdeal, hitungKaloriTarget, hitungProteinTarget } from '../../lib/calculations';
import { useAppStore } from '../../store/useAppStore';
import type { GoalSetting } from '../../types';

export default function GoalForm() {
  const { profile, goal, setGoal, generateAI, applyAI } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);
  
  // State form bawaan
  const [form, setForm] = useState<GoalSetting>(goal || {
    tipe: 'cutting', beratTarget: 0, tanggalMulai: new Date().toISOString().split('T')[0],
    durasiMinggu: 12, tanggalSelesai: '', kaloriHarian: 0, proteinHarian: 0,
  });

  // State AI
  const [showAIOptions, setShowAIOptions] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);
  const [aiOpts, setAiOpts] = useState({
    makanan: true, jadwalMakan: true, latihan: true, jadwalLatihan: true, pola: 'harian' 
  });

  const calculateEndDate = (startStr: string, weeks: number) => {
    try {
      const d = new Date(startStr);
      d.setDate(d.getDate() + (weeks * 7));
      return d.toISOString().split('T')[0];
    } catch { return ''; }
  };

  useEffect(() => { if (goal) setForm(goal); }, [goal]);

  useEffect(() => {
    setForm((f) => ({ ...f, tanggalSelesai: calculateEndDate(form.tanggalMulai, form.durasiMinggu) }));
  }, [form.tanggalMulai, form.durasiMinggu]);

  useEffect(() => {
    if (profile && form.beratTarget === 0) setForm((f) => ({ ...f, beratTarget: hitungBeratIdeal(profile) }));
  }, [profile]);

  const handleSave = async () => {
    if (!profile) { Alert.alert('Peringatan', 'Isi profil terlebih dahulu'); return; }
    setIsLoading(true);
    const kalori = hitungKaloriTarget(profile, form);
    const protein = hitungProteinTarget(profile, form);
    await setGoal({ ...form, kaloriHarian: kalori, proteinHarian: protein });
    setIsLoading(false);
  };

  // Handler AI
  const handleGenerateAI = async () => {
    if (!profile) { Alert.alert('Perhatian', 'Isi data Profil terlebih dahulu sebelum menggunakan AI.'); return; }
    setAiLoading(true);
    setAiResult(null);
    const result = await generateAI(aiOpts);
    if (result) setAiResult(result);
    setAiLoading(false);
  };

  const handleApplyAI = async () => {
    if (!aiResult) return;
    const success = await applyAI(aiResult);
    if (success) {
      setAiResult(null); 
      setShowAIOptions(false);
    }
  };

  const toggleOpt = (key: keyof typeof aiOpts) => setAiOpts(s => ({ ...s, [key]: !s[key] }));

  const getHariName = (num: string | number) => {
    if (num === '' || num === null) return 'Tiap Hari';
    const hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    return hari[Number(num)] || 'Tiap Hari';
  };

  return (
    <ScrollView style={tw`flex-1 p-4`}>
      
      {/* KARTU 1: PENGATURAN TUJUAN UTAMA */}
      <View style={tw`bg-[#1c2954] rounded-[24px] p-5 shadow-lg border border-white/5 mb-6`}>
        <View style={tw`flex-row items-center gap-2 mb-5`}>
          <Ionicons name="flag" size={20} color="#f59e0b" />
          <Text style={tw`text-base font-bold text-white`}>Pengaturan Tujuan</Text>
        </View>
        
        {!profile && (
          <View style={tw`bg-red-500/10 border border-red-500/20 p-3 rounded-xl mb-4`}>
            <Text style={tw`text-red-400 text-xs text-center font-bold`}>Silakan isi profil terlebih dahulu.</Text>
          </View>
        )}

        <View style={tw`gap-4`}>
          <View style={tw`flex-row justify-between gap-3`}>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1.5`}>Tipe Program</Text>
              <View style={tw`bg-[#0B1228] border border-white/10 rounded-xl overflow-hidden justify-center h-12`}>
                <Picker selectedValue={form.tipe} onValueChange={(v) => setForm({...form, tipe: v as GoalSetting['tipe']})} style={tw`h-12 text-white text-sm`} dropdownIconColor="white">
                  <Picker.Item label="Bulking" value="bulking" />
                  <Picker.Item label="Cutting" value="cutting" />
                  <Picker.Item label="Maintenance" value="keduanya" />
                </Picker>
              </View>
            </View>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1.5`}>Berat Target (kg)</Text>
              <TextInput keyboardType="numeric" style={tw`bg-[#0B1228] border border-white/10 text-white rounded-xl px-4 h-12 text-sm font-bold`} value={form.beratTarget.toString()} onChangeText={(t) => setForm({...form, beratTarget: Number(t)})} />
            </View>
          </View>

          <View style={tw`flex-row justify-between gap-3`}>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1.5`}>Mulai (YYYY-MM-DD)</Text>
              <TextInput style={tw`bg-[#0B1228] border border-white/10 text-white rounded-xl px-4 h-12 text-sm font-bold`} value={form.tanggalMulai} onChangeText={(t) => setForm({...form, tanggalMulai: t})} />
            </View>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1.5`}>Durasi (minggu)</Text>
              <TextInput keyboardType="numeric" style={tw`bg-[#0B1228] border border-white/10 text-white rounded-xl px-4 h-12 text-sm font-bold`} value={form.durasiMinggu.toString()} onChangeText={(t) => setForm({...form, durasiMinggu: Number(t)})} />
            </View>
          </View>

          <View style={tw`bg-[#3b82f6]/10 border border-[#3b82f6]/20 p-4 rounded-xl mt-2`}>
            <View style={tw`flex-row justify-between items-center mb-2`}>
              <Text style={tw`text-xs text-gray-300 font-medium`}>Tanggal Selesai</Text>
              <Text style={tw`text-sm text-white font-black`}>{form.tanggalSelesai}</Text>
            </View>
            {profile && (
              <>
                <View style={tw`flex-row justify-between items-center mb-2`}>
                  <Text style={tw`text-xs text-gray-300 font-medium`}>Kalori Target</Text>
                  <Text style={tw`text-sm text-[#f59e0b] font-black`}>{hitungKaloriTarget(profile, form)} <Text style={tw`text-[10px] text-gray-400 font-normal`}>kcal/hari</Text></Text>
                </View>
                <View style={tw`flex-row justify-between items-center`}>
                  <Text style={tw`text-xs text-gray-300 font-medium`}>Protein Target</Text>
                  <Text style={tw`text-sm text-[#3b82f6] font-black`}>{hitungProteinTarget(profile, form)} <Text style={tw`text-[10px] text-gray-400 font-normal`}>g/hari</Text></Text>
                </View>
              </>
            )}
          </View>

          <TouchableOpacity onPress={handleSave} disabled={!profile || isLoading} style={tw`${profile ? 'bg-[#3b82f6]' : 'bg-gray-600'} py-4 rounded-xl mt-2 items-center flex-row justify-center shadow-lg`}>
            {isLoading ? <ActivityIndicator color="white" /> : <Text style={tw`text-white font-bold tracking-wide`}>Simpan Tujuan</Text>}
          </TouchableOpacity>
        </View>
      </View>

      {/* KARTU 2: REKOMENDASI AI DENGAN TEMA GELAP YANG SAMA */}
      <View style={tw`bg-[#1c2954] rounded-[24px] shadow-lg border border-white/5 mb-12`}>
        <TouchableOpacity onPress={() => setShowAIOptions(!showAIOptions)} style={tw`flex-row items-center justify-between p-5`}>
          <View style={tw`flex-row items-center gap-3`}>
            <Ionicons name="sparkles" size={24} color="#10b981" />
            <View>
              <Text style={tw`font-bold text-emerald-400 text-base`}>Rekomendasi AI</Text>
              <Text style={tw`text-xs text-gray-400 mt-0.5`}>Buat jadwal & makanan otomatis</Text>
            </View>
          </View>
          <Ionicons name={showAIOptions ? "chevron-up" : "chevron-down"} size={20} color="#10b981" />
        </TouchableOpacity>

        {showAIOptions && (
          <View style={tw`px-5 pb-5 border-t border-white/10 pt-4`}>
            <Text style={tw`text-[10px] font-bold text-gray-400 mb-3 uppercase tracking-wider`}>Data yang ingin dibuat:</Text>
            <View style={tw`flex-row flex-wrap gap-2 mb-5`}>
              <TouchableOpacity onPress={() => toggleOpt('makanan')} style={tw`flex-row items-center px-3 py-2 rounded-xl border ${aiOpts.makanan ? 'bg-emerald-500/20 border-emerald-500/50' : 'bg-[#0B1228] border-white/10'}`}>
                <Ionicons name={aiOpts.makanan ? "checkbox" : "square-outline"} size={16} color={aiOpts.makanan ? "#10b981" : "#9ca3af"} style={tw`mr-2`} />
                <Text style={tw`text-xs font-bold ${aiOpts.makanan ? 'text-emerald-400' : 'text-gray-400'}`}>Makanan</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => toggleOpt('jadwalMakan')} style={tw`flex-row items-center px-3 py-2 rounded-xl border ${aiOpts.jadwalMakan ? 'bg-emerald-500/20 border-emerald-500/50' : 'bg-[#0B1228] border-white/10'}`}>
                <Ionicons name={aiOpts.jadwalMakan ? "checkbox" : "square-outline"} size={16} color={aiOpts.jadwalMakan ? "#10b981" : "#9ca3af"} style={tw`mr-2`} />
                <Text style={tw`text-xs font-bold ${aiOpts.jadwalMakan ? 'text-emerald-400' : 'text-gray-400'}`}>Jadwal Makan</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => toggleOpt('latihan')} style={tw`flex-row items-center px-3 py-2 rounded-xl border ${aiOpts.latihan ? 'bg-emerald-500/20 border-emerald-500/50' : 'bg-[#0B1228] border-white/10'}`}>
                <Ionicons name={aiOpts.latihan ? "checkbox" : "square-outline"} size={16} color={aiOpts.latihan ? "#10b981" : "#9ca3af"} style={tw`mr-2`} />
                <Text style={tw`text-xs font-bold ${aiOpts.latihan ? 'text-emerald-400' : 'text-gray-400'}`}>Latihan</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => toggleOpt('jadwalLatihan')} style={tw`flex-row items-center px-3 py-2 rounded-xl border ${aiOpts.jadwalLatihan ? 'bg-emerald-500/20 border-emerald-500/50' : 'bg-[#0B1228] border-white/10'}`}>
                <Ionicons name={aiOpts.jadwalLatihan ? "checkbox" : "square-outline"} size={16} color={aiOpts.jadwalLatihan ? "#10b981" : "#9ca3af"} style={tw`mr-2`} />
                <Text style={tw`text-xs font-bold ${aiOpts.jadwalLatihan ? 'text-emerald-400' : 'text-gray-400'}`}>Jadwal Latihan</Text>
              </TouchableOpacity>
            </View>

            <Text style={tw`text-[10px] font-bold text-gray-400 mb-3 uppercase tracking-wider`}>Pola Jadwal:</Text>
            <View style={tw`flex-row gap-3 mb-6`}>
              <TouchableOpacity onPress={() => setAiOpts({...aiOpts, pola: 'harian'})} style={tw`flex-1 py-3 rounded-xl border items-center ${aiOpts.pola === 'harian' ? 'bg-[#3b82f6]/20 border-[#3b82f6]/50' : 'bg-[#0B1228] border-white/10'}`}>
                <Text style={tw`text-xs font-bold ${aiOpts.pola === 'harian' ? 'text-[#3b82f6]' : 'text-gray-400'}`}>Sama Tiap Hari</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setAiOpts({...aiOpts, pola: 'mingguan'})} style={tw`flex-1 py-3 rounded-xl border items-center ${aiOpts.pola === 'mingguan' ? 'bg-[#3b82f6]/20 border-[#3b82f6]/50' : 'bg-[#0B1228] border-white/10'}`}>
                <Text style={tw`text-xs font-bold ${aiOpts.pola === 'mingguan' ? 'text-[#3b82f6]' : 'text-gray-400'}`}>Variasi 1 Minggu</Text>
              </TouchableOpacity>
            </View>

            {aiLoading ? (
              <View style={tw`items-center py-6`}>
                <ActivityIndicator size="large" color="#10b981" />
                <Text style={tw`text-sm text-emerald-400 mt-4 font-medium`}>AI sedang meracik jadwal terbaik...</Text>
              </View>
            ) : (
              <TouchableOpacity onPress={handleGenerateAI} style={tw`bg-[#10b981] py-4 rounded-xl items-center shadow-lg`}>
                <Text style={tw`text-[#0B1228] font-black tracking-wide`}>Generate dengan AI</Text>
              </TouchableOpacity>
            )}

            {/* HASIL AI DENGAN TEMA GELAP */}
            {aiResult && !aiLoading && (
              <View style={tw`mt-6 pt-5 border-t border-white/10`}>
                <View style={tw`bg-[#3b82f6]/10 p-4 rounded-xl border border-[#3b82f6]/30 mb-5`}>
                  <Ionicons name="information-circle" size={20} color="#60a5fa" style={tw`mb-2`} />
                  <Text style={tw`text-xs text-blue-200 leading-5 italic`}>"{aiResult.summary_note}"</Text>
                </View>

                {aiResult.foods && aiResult.foods.length > 0 && (
                  <View style={tw`mb-5`}>
                    <Text style={tw`text-[10px] font-bold text-gray-400 mb-2 tracking-wider`}>MAKANAN BARU ({aiResult.foods.length})</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      {aiResult.foods.map((item: any, idx: number) => (
                        <View key={idx} style={tw`bg-[#0B1228] border border-white/10 p-3 rounded-xl mr-3 w-40`}>
                          <Text style={tw`font-bold text-white text-sm`} numberOfLines={1}>{item.nama}</Text>
                          <Text style={tw`text-[10px] text-gray-400 mt-1`}>{item.kalori} kcal • {item.protein}g Protein</Text>
                        </View>
                      ))}
                    </ScrollView>
                  </View>
                )}

                {aiResult.meal_plans && aiResult.meal_plans.length > 0 && (
                  <View style={tw`mb-5`}>
                    <Text style={tw`text-[10px] font-bold text-gray-400 mb-2 tracking-wider`}>JADWAL MAKAN ({aiResult.meal_plans.length})</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      {aiResult.meal_plans.map((item: any, idx: number) => (
                        <View key={idx} style={tw`bg-[#0B1228] border border-orange-500/30 p-3 rounded-xl mr-3 w-48`}>
                          <Text style={tw`font-bold text-orange-400 text-sm`} numberOfLines={1}>{item.nama}</Text>
                          <Text style={tw`text-[10px] text-orange-200 mt-1`}>{item.waktu} • {getHariName(item.hari_aktif)}</Text>
                          <Text style={tw`text-xs text-gray-300 mt-2`} numberOfLines={1}>{item.nama_makanan} ({item.porsi_gram}g)</Text>
                        </View>
                      ))}
                    </ScrollView>
                  </View>
                )}

                {aiResult.workout_plans && aiResult.workout_plans.length > 0 && (
                  <View style={tw`mb-6`}>
                    <Text style={tw`text-[10px] font-bold text-gray-400 mb-2 tracking-wider`}>JADWAL LATIHAN ({aiResult.workout_plans.length})</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      {aiResult.workout_plans.map((item: any, idx: number) => (
                        <View key={idx} style={tw`bg-[#0B1228] border border-emerald-500/30 p-3 rounded-xl mr-3 w-48`}>
                          <Text style={tw`font-bold text-emerald-400 text-sm`} numberOfLines={1}>{item.nama}</Text>
                          <Text style={tw`text-[10px] text-emerald-200 mt-1`}>{item.waktu} • {getHariName(item.hari_aktif)}</Text>
                          <Text style={tw`text-xs text-gray-300 mt-2`} numberOfLines={1}>{item.nama_latihan} ({item.durasi_menit} mnt)</Text>
                        </View>
                      ))}
                    </ScrollView>
                  </View>
                )}

                <TouchableOpacity onPress={handleApplyAI} style={tw`bg-[#3b82f6] py-4 rounded-xl flex-row justify-center items-center shadow-lg`}>
                  <Ionicons name="cloud-upload" size={20} color="white" style={tw`mr-2`} />
                  <Text style={tw`text-white font-bold text-base tracking-wide`}>Apply to Master Data</Text>
                </TouchableOpacity>
                <Text style={tw`text-[10px] text-gray-400 text-center mt-3`}>Data jadwal akan ditimpa, Makanan/Latihan ditambahkan.</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
}