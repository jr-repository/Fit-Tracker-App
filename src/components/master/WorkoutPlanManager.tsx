import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import { cekKonflikWaktu } from '../../lib/calculations';
import { useAppStore } from '../../store/useAppStore';
import type { WorkoutEntry, WorkoutPlan } from '../../types';

const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export default function WorkoutPlanManager() {
  const { exercises, mealPlans, workoutPlans, addWorkoutPlan, deleteWorkoutPlan } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [form, setForm] = useState<Omit<WorkoutPlan, 'id'>>({
    nama: '', waktu: '08:00', durasiMenit: 60, entries: [], hariAktif: [], ulangiHarian: true,
  });

  const addEntry = () => {
    if (exercises.length === 0) { 
      Alert.alert('Peringatan', 'Anda belum memiliki data latihan di database. Silakan tambah di menu Latihan terlebih dahulu.'); 
      return; 
    }
    setForm({ ...form, entries: [...form.entries, { id: Math.random().toString(), exerciseId: exercises[0].id, sets: 3, reps: 12 }] });
  };

  const removeEntry = (id: string) => setForm({ ...form, entries: form.entries.filter((e) => e.id !== id) });

  const updateEntry = (id: string, updates: Partial<WorkoutEntry>) => {
    setForm({ ...form, entries: form.entries.map((e) => e.id === id ? { ...e, ...updates } : e) });
  };

  const toggleHari = (h: number) => {
    setForm((f) => ({
      ...f, ulangiHarian: false,
      hariAktif: f.hariAktif.includes(h) ? f.hariAktif.filter((x) => x !== h) : [...f.hariAktif, h],
    }));
  };

  const handleSave = async () => {
    if (!form.nama) { Alert.alert('Peringatan', 'Nama jadwal wajib diisi.'); return; }
    if (!form.waktu) { Alert.alert('Peringatan', 'Waktu wajib diisi.'); return; }
    if (form.entries.length === 0) { Alert.alert('Peringatan', 'Jadwal latihan harus memiliki minimal 1 gerakan.'); return; }

    for (const mp of mealPlans) {
      if (cekKonflikWaktu(form.waktu, form.durasiMenit, mp.waktu, mp.durasiMenit)) {
        Alert.alert('Konflik Waktu', `Jadwal ini bentrok dengan jadwal makan "${mp.nama}" (${mp.waktu})`); return;
      }
    }

    setIsSaving(true);
    await addWorkoutPlan({ id: Math.random().toString(), ...form });
    setForm({ nama: '', waktu: '08:00', durasiMenit: 60, entries: [], hariAktif: [], ulangiHarian: true });
    setShowForm(false);
    setIsSaving(false);
  };

  const handleDelete = (id: string, nama: string) => {
    Alert.alert("Konfirmasi Hapus", `Apakah Anda yakin ingin menghapus jadwal "${nama}" dari database?`, [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: () => deleteWorkoutPlan(id) }
    ]);
  };

  return (
    <View style={tw`bg-[#1c2954] rounded-[24px] p-5 shadow-lg border border-white/5`}>
      <View style={tw`flex-row justify-between items-center mb-5`}>
        <View style={tw`flex-row items-center gap-2`}>
          <Ionicons name="fitness" size={24} color="#4ade80" />
          <Text style={tw`text-base font-bold text-white`}>Jadwal Latihan</Text>
        </View>
        <TouchableOpacity onPress={() => setShowForm(!showForm)} style={tw`bg-white/10 px-4 py-1.5 rounded-full border border-white/10`}>
          <Text style={tw`text-xs font-bold ${showForm ? 'text-red-400' : 'text-white'}`}>{showForm ? 'Batal' : '+ Tambah'}</Text>
        </TouchableOpacity>
      </View>

      {showForm && (
        <View style={tw`bg-[#0B1228] p-4 rounded-[20px] mb-6 border border-white/5`}>
          <View style={tw`flex-row justify-between gap-2 mb-4`}>
            <View style={tw`flex-[2]`}>
              <Text style={tw`text-[10px] text-gray-400 font-bold uppercase mb-1.5`}>Nama</Text>
              <TextInput style={tw`bg-[#1c2954] text-white border border-white/10 rounded-xl px-3 h-10 text-xs font-medium`} value={form.nama} onChangeText={(t) => setForm({...form, nama: t})} />
            </View>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[10px] text-gray-400 font-bold uppercase mb-1.5`}>Waktu</Text>
              <TextInput style={tw`bg-[#1c2954] text-white border border-white/10 rounded-xl px-3 h-10 text-xs font-medium text-center`} value={form.waktu} onChangeText={(t) => setForm({...form, waktu: t})} />
            </View>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[10px] text-gray-400 font-bold uppercase mb-1.5`}>Durasi</Text>
              <TextInput keyboardType="numeric" style={tw`bg-[#1c2954] text-white border border-white/10 rounded-xl px-3 h-10 text-xs font-medium text-center`} value={form.durasiMenit.toString()} onChangeText={(t) => setForm({...form, durasiMenit: Number(t)})} />
            </View>
          </View>

          <Text style={tw`text-[10px] text-gray-400 font-bold uppercase mb-2`}>Hari Aktif</Text>
          <View style={tw`flex-row flex-wrap gap-2 mb-5`}>
            <TouchableOpacity onPress={() => setForm({...form, ulangiHarian: !form.ulangiHarian, hariAktif: []})} style={tw`px-3 py-1.5 rounded-lg border ${form.ulangiHarian ? 'bg-[#4ade80] border-[#4ade80]' : 'bg-white/5 border-white/10'}`}>
              <Text style={tw`text-xs font-bold ${form.ulangiHarian ? '#0B1228' : 'text-gray-400'}`}>Tiap Hari</Text>
            </TouchableOpacity>
            {!form.ulangiHarian && HARI.map((h, i) => (
              <TouchableOpacity key={i} onPress={() => toggleHari(i)} style={tw`px-3 py-1.5 rounded-lg border ${form.hariAktif.includes(i) ? 'bg-[#4ade80] border-[#4ade80]' : 'bg-white/5 border-white/10'}`}>
                <Text style={tw`text-xs font-bold ${form.hariAktif.includes(i) ? '#0B1228' : 'text-gray-400'}`}>{h}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={tw`flex-row justify-between items-center mb-3 pb-2 border-b border-white/10`}>
            <Text style={tw`text-xs text-white font-bold`}>Gerakan Latihan</Text>
            <TouchableOpacity onPress={addEntry} style={tw`bg-[#3b82f6]/20 px-3 py-1 rounded-full`}>
              <Text style={tw`text-[10px] font-bold text-[#3b82f6]`}>+ Item</Text>
            </TouchableOpacity>
          </View>
          
          {form.entries.map((entry) => (
            <View key={entry.id} style={tw`flex-row items-center gap-2 mb-3`}>
              <View style={tw`flex-1 bg-[#1c2954] border border-white/10 rounded-xl h-10 justify-center overflow-hidden`}>
                <Picker selectedValue={entry.exerciseId} onValueChange={(v) => updateEntry(entry.id, { exerciseId: v })} style={tw`h-10 text-white text-xs`} dropdownIconColor="white">
                  {exercises.map((e) => <Picker.Item key={e.id} label={e.nama} value={e.id} />)}
                </Picker>
              </View>
              <TextInput keyboardType="numeric" style={tw`bg-[#1c2954] text-white border border-white/10 rounded-xl px-2 h-10 text-xs w-10 text-center font-bold`} value={entry.sets.toString()} onChangeText={(t) => updateEntry(entry.id, { sets: Number(t) })} />
              <Text style={tw`text-[10px] text-gray-500 font-bold`}>x</Text>
              <TextInput keyboardType="numeric" style={tw`bg-[#1c2954] text-white border border-white/10 rounded-xl px-2 h-10 text-xs w-10 text-center font-bold`} value={entry.reps.toString()} onChangeText={(t) => updateEntry(entry.id, { reps: Number(t) })} />
              <TouchableOpacity onPress={() => removeEntry(entry.id)} style={tw`p-2 bg-red-500/10 rounded-xl ml-1`}>
                <Ionicons name="trash" size={16} color="#f87171" />
              </TouchableOpacity>
            </View>
          ))}

          <TouchableOpacity onPress={handleSave} disabled={isSaving} style={tw`bg-[#4ade80] py-3 rounded-xl mt-4 items-center flex-row justify-center shadow-lg`}>
            {isSaving ? <ActivityIndicator size="small" color="#0B1228" /> : <Text style={tw`text-[#0B1228] text-sm font-black tracking-wide`}>Simpan Jadwal</Text>}
          </TouchableOpacity>
        </View>
      )}

      {workoutPlans.length === 0 ? (
        <Text style={tw`text-xs text-gray-500 text-center py-4 bg-[#0B1228] rounded-2xl border border-white/5`}>Belum ada jadwal latihan.</Text>
      ) : (
        <View style={tw`gap-3`}>
          {workoutPlans.map((wp) => (
            <View key={wp.id} style={tw`bg-[#0B1228] border border-white/5 rounded-2xl p-4 shadow-md`}>
              <TouchableOpacity onPress={() => setExpandedId(expandedId === wp.id ? null : wp.id)} style={tw`flex-row justify-between items-center`} activeOpacity={0.7}>
                <View style={tw`flex-row items-center gap-3`}>
                  <View style={tw`w-10 h-10 rounded-xl bg-white/5 items-center justify-center border border-white/5`}>
                    <Ionicons name="time" size={20} color="#4ade80" />
                  </View>
                  <View>
                    <Text style={tw`text-sm font-bold text-white mb-0.5`}>{wp.nama}</Text>
                    <Text style={tw`text-[10px] text-[#4ade80] font-bold`}>{wp.waktu} <Text style={tw`text-gray-500 font-normal`}>• {wp.durasiMenit} mnt</Text></Text>
                  </View>
                </View>
                <View style={tw`flex-row items-center gap-3`}>
                  <Text style={tw`text-[10px] font-bold text-gray-400 bg-white/5 px-2 py-1 rounded-md`}>{wp.entries.length} Gerakan</Text>
                  <TouchableOpacity onPress={() => handleDelete(wp.id, wp.nama)} style={tw`p-1.5 bg-red-500/10 rounded-lg`}>
                    <Ionicons name="trash" size={16} color="#f87171" />
                  </TouchableOpacity>
                  <Ionicons name={expandedId === wp.id ? "chevron-up" : "chevron-down"} size={18} color="#9ca3af" />
                </View>
              </TouchableOpacity>

              {expandedId === wp.id && (
                <View style={tw`mt-4 border-t border-white/10 pt-3 gap-2`}>
                  {wp.entries.map((e) => {
                    const ex = exercises.find((x) => x.id === e.exerciseId);
                    if (!ex) return null;
                    return (
                      <View key={e.id} style={tw`flex-row justify-between items-center bg-[#1c2954] p-2.5 rounded-xl`}>
                        <View style={tw`flex-row items-center gap-2`}>
                          <View style={tw`w-1.5 h-1.5 rounded-full bg-[#4ade80]`} />
                          <Text style={tw`text-xs text-gray-300 font-medium`}>{ex.nama}</Text>
                        </View>
                        <Text style={tw`text-xs font-black text-white`}>{e.sets} <Text style={tw`font-normal text-gray-500`}>sets ×</Text> {e.reps} <Text style={tw`font-normal text-gray-500`}>reps</Text></Text>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}