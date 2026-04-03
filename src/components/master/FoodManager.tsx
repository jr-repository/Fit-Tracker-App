import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import { useAppStore } from '../../store/useAppStore';

export default function FoodManager() {
  const { foods, addFood, deleteFood } = useAppStore();
  const [form, setForm] = useState({ nama: '', kaloriPer100g: '', proteinPer100g: '', hargaPer100g: '' });
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = async () => {
    if (!form.nama) { Alert.alert('Peringatan', 'Nama makanan wajib diisi'); return; }
    setIsAdding(true);
    await addFood({ 
      id: Math.random().toString(), 
      nama: form.nama, 
      kaloriPer100g: Number(form.kaloriPer100g) || 0, 
      proteinPer100g: Number(form.proteinPer100g) || 0, 
      hargaPer100g: Number(form.hargaPer100g) || 0 
    });
    setForm({ nama: '', kaloriPer100g: '', proteinPer100g: '', hargaPer100g: '' });
    setIsAdding(false);
  };

  const handleDelete = (id: string, nama: string) => {
    Alert.alert("Konfirmasi", `Hapus ${nama} dari database?`, [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: () => deleteFood(id) }
    ]);
  };

  return (
    <View style={tw`bg-[#1c2954] rounded-[24px] p-5 shadow-lg border border-white/5`}>
      <View style={tw`flex-row items-center gap-2 mb-5`}>
        <Ionicons name="fast-food" size={20} color="#f59e0b" />
        <Text style={tw`text-base font-bold text-white`}>Daftar Makanan</Text>
      </View>
      
      <View style={tw`gap-3 mb-6`}>
        <TextInput 
          style={tw`bg-[#0B1228] border border-white/10 text-white rounded-xl px-4 py-3 text-sm font-medium`} 
          placeholder="Nama (cth: Dada Ayam)" 
          placeholderTextColor="#6b7280"
          value={form.nama} 
          onChangeText={(t) => setForm({...form, nama: t})} 
        />
        <View style={tw`flex-row justify-between gap-2`}>
          <TextInput style={tw`flex-1 bg-[#0B1228] border border-white/10 text-white rounded-xl px-3 py-3 text-xs text-center`} placeholder="Kcal/100g" placeholderTextColor="#6b7280" keyboardType="numeric" value={form.kaloriPer100g} onChangeText={(t) => setForm({...form, kaloriPer100g: t})} />
          <TextInput style={tw`flex-1 bg-[#0B1228] border border-white/10 text-white rounded-xl px-3 py-3 text-xs text-center`} placeholder="Pro/100g" placeholderTextColor="#6b7280" keyboardType="numeric" value={form.proteinPer100g} onChangeText={(t) => setForm({...form, proteinPer100g: t})} />
          <TextInput style={tw`flex-1 bg-[#0B1228] border border-white/10 text-white rounded-xl px-3 py-3 text-xs text-center`} placeholder="Rp/100g" placeholderTextColor="#6b7280" keyboardType="numeric" value={form.hargaPer100g} onChangeText={(t) => setForm({...form, hargaPer100g: t})} />
        </View>
        <TouchableOpacity onPress={handleAdd} disabled={isAdding} style={tw`bg-[#3b82f6] py-3.5 rounded-xl items-center flex-row justify-center mt-2 shadow-lg`}>
          {isAdding ? <ActivityIndicator size="small" color="white" /> : <Text style={tw`text-white font-bold text-sm tracking-wide`}>+ Simpan Makanan</Text>}
        </TouchableOpacity>
      </View>

      <View style={tw`bg-[#0B1228] rounded-2xl p-2 border border-white/5`}>
        {foods.length === 0 ? (
          <Text style={tw`text-xs text-gray-500 text-center py-4`}>Belum ada makanan di database.</Text>
        ) : (
          foods.map((f) => (
            <View key={f.id} style={tw`flex-row justify-between items-center p-3 border-b border-white/5 last:border-0`}>
              <View style={tw`flex-1`}>
                <Text style={tw`text-sm font-bold text-gray-200 mb-0.5`}>{f.nama}</Text>
                <Text style={tw`text-[10px] text-gray-500 font-medium`}>{f.kaloriPer100g} kcal  •  {f.proteinPer100g}g  •  Rp{f.hargaPer100g}</Text>
              </View>
              <TouchableOpacity onPress={() => handleDelete(f.id, f.nama)} style={tw`p-2 bg-red-500/10 rounded-lg ml-2`}>
                <Ionicons name="trash" size={16} color="#f87171" />
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    </View>
  );
}