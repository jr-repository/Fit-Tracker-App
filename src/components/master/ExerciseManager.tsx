import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import { useAppStore } from '../../store/useAppStore';

export default function ExerciseManager() {
  const { exercises, addExercise, deleteExercise } = useAppStore();
  const [nama, setNama] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = async () => {
    if (!nama) { Alert.alert('Peringatan', 'Nama latihan wajib diisi'); return; }
    setIsAdding(true);
    await addExercise({ id: Math.random().toString(), nama });
    setNama('');
    setIsAdding(false);
  };

  const handleDelete = (id: string, nama: string) => {
    Alert.alert("Konfirmasi", `Hapus latihan ${nama} dari database?`, [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: () => deleteExercise(id) }
    ]);
  };

  return (
    <View style={tw`bg-[#1c2954] rounded-[24px] p-5 shadow-lg border border-white/5`}>
      <View style={tw`flex-row items-center gap-2 mb-5`}>
        <Ionicons name="barbell" size={20} color="#4ade80" />
        <Text style={tw`text-base font-bold text-white`}>Daftar Latihan</Text>
      </View>
      
      <View style={tw`flex-row mb-6`}>
        <TextInput 
          style={tw`flex-1 bg-[#0B1228] border border-white/10 text-white rounded-xl px-4 py-3 text-sm mr-3 font-medium`} 
          placeholder="Nama Latihan (cth: Push Up)" 
          placeholderTextColor="#6b7280"
          value={nama} 
          onChangeText={setNama} 
        />
        <TouchableOpacity onPress={handleAdd} disabled={isAdding} style={tw`bg-[#4ade80] px-4 justify-center rounded-xl shadow-lg`}>
          {isAdding ? <ActivityIndicator size="small" color="#1c2954" /> : <Ionicons name="add" size={24} color="#1c2954" />}
        </TouchableOpacity>
      </View>

      <View style={tw`bg-[#0B1228] rounded-xl p-2 border border-white/5`}>
        {exercises.length === 0 ? (
          <Text style={tw`text-xs text-gray-500 text-center py-4`}>Belum ada latihan di database.</Text>
        ) : (
          exercises.map((e) => (
            <View key={e.id} style={tw`flex-row justify-between items-center p-3 border-b border-white/5 last:border-0`}>
              <View style={tw`flex-row items-center gap-3`}>
                <View style={tw`w-2 h-2 rounded-full bg-[#4ade80]`} />
                <Text style={tw`text-sm font-bold text-gray-200`}>{e.nama}</Text>
              </View>
              <TouchableOpacity onPress={() => handleDelete(e.id, e.nama)} style={tw`p-2 bg-red-500/10 rounded-lg`}>
                <Ionicons name="trash" size={16} color="#f87171" />
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    </View>
  );
}