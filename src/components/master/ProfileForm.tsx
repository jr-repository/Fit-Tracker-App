import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import { hitungBeratIdeal, hitungBMR, hitungTDEE } from '../../lib/calculations';
import { useAppStore } from '../../store/useAppStore';
import type { UserProfile } from '../../types';

export default function ProfileForm() {
  const { profile, setProfile } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);
  
  const defaultForm: UserProfile = {
    nama: '', umur: 0, tinggiBadan: 0, beratBadan: 0,
    jenisKelamin: 'pria', tingkatAktivitas: 'sedang',
  };
  
  const [form, setForm] = useState<UserProfile>(profile || defaultForm);

  useEffect(() => {
    if (profile) setForm(profile);
  }, [profile]);

  const handleSave = async () => {
    if (!form.nama) { Alert.alert('Peringatan', 'Nama harus diisi'); return; }
    setIsLoading(true);
    await setProfile(form);
    setIsLoading(false);
  };

  return (
    <View style={tw`bg-[#1c2954] rounded-[24px] p-5 shadow-lg border border-white/5`}>
      <View style={tw`flex-row items-center gap-2 mb-6`}>
        <Ionicons name="person" size={20} color="#3b82f6" />
        <Text style={tw`text-base font-bold text-white`}>Profil Pribadi</Text>
      </View>
      
      <View style={tw`gap-4`}>
        <View>
          <Text style={tw`text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1.5`}>Nama Lengkap</Text>
          <TextInput 
            style={tw`bg-[#0B1228] border border-white/10 text-white rounded-xl px-4 h-12 text-sm font-bold`} 
            value={form.nama || ''} 
            onChangeText={(t) => setForm({...form, nama: t})} 
            placeholder="Masukkan Nama Anda"
            placeholderTextColor="#4b5563"
          />
        </View>
        
        <View style={tw`flex-row justify-between gap-3`}>
          <View style={tw`flex-1`}>
            <Text style={tw`text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1.5`}>Umur</Text>
            <TextInput keyboardType="numeric" style={tw`bg-[#0B1228] border border-white/10 text-white rounded-xl px-4 h-12 text-sm font-bold text-center`} value={(form.umur || 0).toString()} onChangeText={(t) => setForm({...form, umur: Number(t)})} />
          </View>
          <View style={tw`flex-1`}>
            <Text style={tw`text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1.5`}>Tinggi (cm)</Text>
            <TextInput keyboardType="numeric" style={tw`bg-[#0B1228] border border-white/10 text-white rounded-xl px-4 h-12 text-sm font-bold text-center`} value={(form.tinggiBadan || 0).toString()} onChangeText={(t) => setForm({...form, tinggiBadan: Number(t)})} />
          </View>
        </View>

        <View style={tw`flex-row justify-between gap-3`}>
          <View style={tw`flex-1`}>
            <Text style={tw`text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1.5`}>Berat (kg)</Text>
            <TextInput keyboardType="numeric" style={tw`bg-[#0B1228] border border-white/10 text-white rounded-xl px-4 h-12 text-sm font-bold text-center`} value={(form.beratBadan || 0).toString()} onChangeText={(t) => setForm({...form, beratBadan: Number(t)})} />
          </View>
          <View style={tw`flex-1`}>
            <Text style={tw`text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1.5`}>Gender</Text>
            <View style={tw`bg-[#0B1228] border border-white/10 rounded-xl overflow-hidden justify-center h-12`}>
              <Picker selectedValue={form.jenisKelamin || 'pria'} onValueChange={(v) => setForm({...form, jenisKelamin: v as 'pria'|'wanita'})} style={tw`h-12 text-white text-sm`} dropdownIconColor="white">
                <Picker.Item label="Pria" value="pria" />
                <Picker.Item label="Wanita" value="wanita" />
              </Picker>
            </View>
          </View>
        </View>

        <View>
          <Text style={tw`text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1.5`}>Tingkat Aktivitas Harian</Text>
          <View style={tw`bg-[#0B1228] border border-white/10 rounded-xl overflow-hidden justify-center h-12`}>
            <Picker selectedValue={form.tingkatAktivitas || 'sedang'} onValueChange={(v) => setForm({...form, tingkatAktivitas: v as UserProfile['tingkatAktivitas']})} style={tw`h-12 text-white text-sm`} dropdownIconColor="white">
              <Picker.Item label="Sedentari (Jarang Gerak)" value="sedentari" />
              <Picker.Item label="Ringan (Olahraga 1-3x/mgg)" value="ringan" />
              <Picker.Item label="Sedang (Olahraga 3-5x/mgg)" value="sedang" />
              <Picker.Item label="Aktif (Olahraga 6-7x/mgg)" value="aktif" />
              <Picker.Item label="Sangat Aktif (Pekerja Fisik)" value="sangat_aktif" />
            </Picker>
          </View>
        </View>

        {/* Dashboard Mini Info */}
        <View style={tw`flex-row justify-between mt-2`}>
          <View style={tw`flex-1 bg-[#4ade80]/10 p-3 rounded-xl border border-[#4ade80]/20 items-center mr-2`}>
            <Text style={tw`text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1`}>Berat Ideal</Text>
            <Text style={tw`text-base font-black text-[#4ade80]`}>{hitungBeratIdeal(form)} <Text style={tw`text-[10px] font-normal`}>kg</Text></Text>
          </View>
          <View style={tw`flex-1 bg-[#3b82f6]/10 p-3 rounded-xl border border-[#3b82f6]/20 items-center mr-2`}>
            <Text style={tw`text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1`}>BMR</Text>
            <Text style={tw`text-base font-black text-[#3b82f6]`}>{Math.round(hitungBMR(form))} <Text style={tw`text-[10px] font-normal`}>kcal</Text></Text>
          </View>
          <View style={tw`flex-1 bg-[#f59e0b]/10 p-3 rounded-xl border border-[#f59e0b]/20 items-center`}>
            <Text style={tw`text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1`}>TDEE</Text>
            <Text style={tw`text-base font-black text-[#f59e0b]`}>{hitungTDEE(form)} <Text style={tw`text-[10px] font-normal`}>kcal</Text></Text>
          </View>
        </View>

        <TouchableOpacity onPress={handleSave} disabled={isLoading} style={tw`bg-[#3b82f6] py-4 rounded-xl mt-4 items-center flex-row justify-center shadow-lg`}>
          {isLoading ? <ActivityIndicator color="white" /> : <Text style={tw`text-white font-bold tracking-wide`}>Simpan Profil</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}