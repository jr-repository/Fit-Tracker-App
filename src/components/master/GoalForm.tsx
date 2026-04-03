import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import { hitungBeratIdeal, hitungKaloriTarget, hitungProteinTarget } from '../../lib/calculations';
import { useAppStore } from '../../store/useAppStore';
import type { GoalSetting } from '../../types';

export default function GoalForm() {
  const { profile, goal, setGoal } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);
  
  const calculateEndDate = (startStr: string, weeks: number) => {
    try {
      const d = new Date(startStr);
      d.setDate(d.getDate() + (weeks * 7));
      return d.toISOString().split('T')[0];
    } catch { return ''; }
  };

  const [form, setForm] = useState<GoalSetting>(goal || {
    tipe: 'cutting', beratTarget: 0, tanggalMulai: new Date().toISOString().split('T')[0],
    durasiMinggu: 12, tanggalSelesai: '', kaloriHarian: 0, proteinHarian: 0,
  });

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

  return (
    <View style={tw`bg-[#1c2954] rounded-[24px] p-5 shadow-lg border border-white/5`}>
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
  );
}