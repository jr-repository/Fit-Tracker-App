import { Ionicons } from '@expo/vector-icons';
import { addDays, format, subDays } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import React, { useEffect, useState } from 'react';
import { Alert, Image, ScrollView, Switch, Text, TouchableOpacity, View, Modal, ActivityIndicator } from 'react-native';
import tw from 'twrnc';
import * as ImagePicker from 'expo-image-picker';
import { getPlansForDay } from '../../src/lib/calculations';
import { useAppStore } from '../../src/store/useAppStore';

const getImageUrl = (path: string) => `https://fittracker.devvisartikamovement.org/api/${path}`;

export default function ProgresScreen() {
  const { mealPlans, workoutPlans, dailyProgress, toggleDailyItem, waNotif, toggleWaNotif } = useAppStore();
  const [selectedDate, setSelectedDate] = useState(new Date());

  // State untuk animasi ">>>" pada task yang sedang berlangsung
  const [arrowAnim, setArrowAnim] = useState('');

  // State untuk Fitur Foto (Upload & Galeri)
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [selectedPhotos, setSelectedPhotos] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [activePlan, setActivePlan] = useState<{ id: string, type: 'meal' | 'workout', name: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fullImageVisible, setFullImageVisible] = useState(false);
  const [currentFullImage, setCurrentFullImage] = useState<string | null>(null);
  const [expandedItems, setExpandedItems] = useState<string[]>([]); // Untuk Accordion Galeri

  useEffect(() => {
    const frames = ['>', '>>', '>>>', ''];
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % frames.length;
      setArrowAnim(frames[i]);
    }, 400);
    return () => clearInterval(interval);
  }, []);

  const safeMealPlans = mealPlans || [];
  const safeWorkoutPlans = workoutPlans || [];
  const safeDailyProgress = dailyProgress || [];

  const dateStr = format(selectedDate, 'yyyy-MM-dd');
  const dayOfWeek = selectedDate.getDay();
  const plans = getPlansForDay(dayOfWeek, safeMealPlans, safeWorkoutPlans);
  const progress = safeDailyProgress.find((d) => d.tanggal === dateStr);

  const isToday = dateStr === format(new Date(), 'yyyy-MM-dd');
  const isPast = selectedDate < new Date(format(new Date(), 'yyyy-MM-dd'));

  const isCompleted = (planId: string, tipe: 'meal' | 'workout') =>
    progress?.items?.some((i) => i.planId === planId && i.tipe === tipe && i.selesai) || false;

  const getStatus = (waktu: string, durasiMenit: number, planId: string, tipe: 'meal' | 'workout') => {
    if (isCompleted(planId, tipe)) return 'selesai';
    if (!isToday && isPast) return 'terlewat';
    if (isToday) {
      const now = new Date();
      const safeWaktu = waktu || '00:00';
      const [h, m] = safeWaktu.split(':').map(Number);
      
      const planStart = new Date();
      planStart.setHours(h || 0, m || 0, 0);

      const planEnd = new Date(planStart);
      planEnd.setMinutes(planEnd.getMinutes() + (durasiMenit || 0));

      if (now > planEnd) return 'terlewat';
      if (now >= planStart && now <= planEnd) return 'berlangsung';
    }
    return 'belum';
  };

  const calDays = Array.from({ length: 14 }, (_, i) => {
    const d = subDays(new Date(), 13 - i);
    return { date: d, dateStr: format(d, 'yyyy-MM-dd') };
  });

  const completedCount = plans.filter(p => isCompleted(p.id, p.tipe)).length;

  // --- LOGIKA UPLOAD & GALERI ---
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Izin Ditolak', 'Dibutuhkan izin kamera.'); return; }
    let result = await ImagePicker.launchCameraAsync({ quality: 0.7, aspect: [4, 3] });
    if (!result.canceled) setSelectedPhotos(prev => [...prev, ...result.assets]);
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.7,
    });
    if (!result.canceled) setSelectedPhotos(prev => [...prev, ...result.assets]);
  };

  const openUploadModal = (planId: string, type: 'meal' | 'workout', name: string) => {
    setActivePlan({ id: planId, type, name });
    setSelectedPhotos([]);
    setUploadModalVisible(true);
  };

  const handleCheckInSubmit = async () => {
    if (selectedPhotos.length === 0) { Alert.alert('Peringatan', 'Upload minimal 1 foto bukti!'); return; }
    if (!activePlan) return;
    setIsSubmitting(true);
    const success = await toggleDailyItem(dateStr, activePlan.id, activePlan.type, selectedPhotos);
    setIsSubmitting(false);
    if (success) {
      setUploadModalVisible(false);
      setExpandedItems([...expandedItems, activePlan.id]); // Buka otomatis galeri setelah upload
    }
  };

  const toggleAccordion = (planId: string) => {
    if (expandedItems.includes(planId)) setExpandedItems(expandedItems.filter(id => id !== planId));
    else setExpandedItems([...expandedItems, planId]);
  };

  const uncheckPlan = (planId: string, type: 'meal' | 'workout') => {
    Alert.alert('Batalkan Progres?', 'Yakin ingin membatalkan check-in ini? Foto bukti akan dihapus.', [
      { text: 'Tidak', style: 'cancel' },
      { text: 'Ya, Batalkan', style: 'destructive', onPress: () => toggleDailyItem(dateStr, planId, type) }
    ]);
  };

  return (
    <View style={tw`flex-1 bg-[#0B1228]`}>
      
      {/* Header Premium dengan Image Background */}
      <View style={tw`relative pt-14 pb-6 px-5 rounded-b-[32px] overflow-hidden shadow-lg z-10`}>
        <Image source={{ uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop' }} style={tw`absolute inset-0 w-full h-full`} resizeMode="cover" />
        <View style={tw`absolute inset-0 bg-[#0B1228]/85`} />

        <View style={tw`relative z-10 flex-row items-center mb-6`}>
          <View style={tw`w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mr-4 backdrop-blur-md border border-white/20`}>
            <Ionicons name="pulse" size={26} color="#4ade80" />
          </View>
          <View>
            <Text style={tw`text-3xl font-extrabold text-white`}>Progres</Text>
            <Text style={tw`text-sm text-gray-300 mt-0.5`}>{completedCount} dari {plans.length} Misi Selesai</Text>
          </View>
        </View>

        {/* Navigasi Tanggal */}
        <View style={tw`relative z-10 flex-row items-center justify-between bg-white/5 border border-white/10 p-2.5 rounded-[20px] mb-5 backdrop-blur-md`}>
          <TouchableOpacity onPress={() => setSelectedDate(d => subDays(d, 1))} style={tw`p-2`}>
            <Ionicons name="chevron-back" size={20} color="white" />
          </TouchableOpacity>
          <View style={tw`items-center flex-row`}>
            <Text style={tw`text-sm font-bold text-white`}>{format(selectedDate, 'EEEE, d MMM yyyy', { locale: idLocale })}</Text>
            {isToday && (
              <View style={tw`bg-[#3b82f6] px-2.5 py-1 rounded-md ml-2`}>
                <Text style={tw`text-[10px] text-white font-bold`}>Today</Text>
              </View>
            )}
          </View>
          <TouchableOpacity onPress={() => setSelectedDate(d => addDays(d, 1))} style={tw`p-2`}>
            <Ionicons name="chevron-forward" size={20} color="white" />
          </TouchableOpacity>
        </View>

        {/* Mini Calendar Scroll */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={tw`relative z-10 flex-row`} ref={(ref) => ref?.scrollToEnd({ animated: true })}>
          {calDays.map((cd) => {
            const isSelected = cd.dateStr === dateStr;
            const isTodayCard = cd.dateStr === format(new Date(), 'yyyy-MM-dd');
            return (
              <TouchableOpacity 
                key={cd.dateStr} 
                onPress={() => setSelectedDate(cd.date)}
                style={tw`items-center justify-center w-14 h-16 mr-3 rounded-[16px] border ${isSelected ? 'border-[#3b82f6] bg-[#3b82f6]' : isTodayCard ? 'border-[#4ade80]/50 bg-[#4ade80]/10' : 'border-white/10 bg-white/5'}`}
              >
                <Text style={tw`text-sm font-bold ${isSelected || isTodayCard ? 'text-white' : 'text-gray-400'}`}>{format(cd.date, 'd')}</Text>
                <Text style={tw`text-[10px] mt-0.5 ${isSelected ? 'text-white/80' : isTodayCard ? 'text-[#4ade80]' : 'text-gray-500'}`}>{format(cd.date, 'EEE', { locale: idLocale })}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView style={tw`flex-1`} contentContainerStyle={tw`p-5 pb-24 pt-6`}>
        
        {/* KARTU PENGATURAN NOTIFIKASI WHATSAPP */}
        <View style={tw`bg-[#1c2954] rounded-[24px] p-5 shadow-lg border ${waNotif ? 'border-[#4ade80]/40' : 'border-white/5'} mb-6 flex-row justify-between items-center`}>
          <View style={tw`flex-1 mr-4`}>
            <View style={tw`flex-row items-center mb-1.5`}>
              <View style={tw`bg-[#25D366]/20 p-1.5 rounded-full mr-2`}>
                <Ionicons name="logo-whatsapp" size={18} color="#25D366" />
              </View>
              <Text style={tw`font-bold text-white`}>Notifikasi WhatsApp</Text>
            </View>
            <Text style={tw`text-[10px] ${waNotif ? 'text-gray-300' : 'text-gray-500'}`}>Pengingat otomatis via WhatsApp 5 menit sebelum jadwal nutrisi atau latihan dimulai.</Text>
          </View>
          <Switch value={waNotif} onValueChange={toggleWaNotif} trackColor={{ false: '#374151', true: '#4ade80' }} thumbColor={waNotif ? '#ffffff' : '#9ca3af'} />
        </View>

        {/* DAFTAR TUGAS */}
        <View style={tw`flex-row justify-between items-center mb-5`}>
          <Text style={tw`text-xl font-bold text-white`}>Timeline Hari Ini</Text>
        </View>
        
        {plans.length === 0 ? (
          <View style={tw`items-center justify-center py-12 bg-[#1c2954] rounded-[24px] border border-white/5`}>
            <Ionicons name="moon-outline" size={56} color="#4b5563" style={tw`mb-4`} />
            <Text style={tw`text-center text-gray-400 text-sm`}>Hari istirahat.{'\n'}Tidak ada jadwal untuk hari ini.</Text>
          </View>
        ) : (
          <View style={tw`gap-4`}>
            {plans.map((plan) => {
              const status = getStatus(plan.waktu || '00:00', plan.durasiMenit || 0, plan.id, plan.tipe);
              const isDisable = !isToday && isPast;
              const isLocked = status === 'belum' || status === 'terlewat';
              const isExpanded = expandedItems.includes(plan.id);
              
              // Ambil foto yang sudah diupload untuk plan ini
              const progressItem = progress?.items?.find(i => i.planId === plan.id && i.tipe === plan.tipe);
              const uploadedPhotos = (progressItem as any)?.photos || [];

              return (
                <View 
                  key={plan.id} 
                  style={tw`rounded-[20px] overflow-hidden border ${
                    status === 'selesai' ? 'bg-[#4ade80]/10 border-[#4ade80]/30' :
                    status === 'berlangsung' ? 'bg-[#3b82f6]/20 border-[#3b82f6] shadow-lg' :
                    status === 'terlewat' ? 'bg-[#f87171]/5 border-[#f87171]/20 opacity-60' : 
                    'bg-[#1c2954] border-white/5 opacity-50'
                  }`}
                >
                  <TouchableOpacity
                    disabled={isDisable}
                    activeOpacity={isLocked ? 1 : 0.7}
                    onPress={() => {
                      if (isToday || !isPast) {
                        if (isLocked) {
                          Alert.alert("Perhatian", status === 'belum' ? "Jadwal ini belum dimulai." : "Waktu untuk jadwal ini sudah terlewat.");
                          return;
                        }
                        if (status === 'selesai') {
                          toggleAccordion(plan.id); // Jika sudah selesai, klik untuk buka/tutup galeri
                        } else {
                          openUploadModal(plan.id, plan.tipe, plan.nama || 'Tugas'); // Jika berlangsung, buka modal upload
                        }
                      }
                    }}
                    style={tw`flex-row items-center p-4`}
                  >
                    {/* Ikon Kiri */}
                    <View style={tw`w-14 h-14 rounded-2xl items-center justify-center mr-4 ${status === 'selesai' ? 'bg-[#4ade80]/20' : status === 'berlangsung' ? 'bg-[#3b82f6]' : status === 'terlewat' ? 'bg-[#f87171]/20' : 'bg-white/5'}`}>
                      {status === 'selesai' ? <Ionicons name="checkmark-done" size={28} color="#4ade80" /> :
                       status === 'terlewat' ? <Ionicons name="close" size={28} color="#f87171" /> :
                       plan.tipe === 'meal' ? <Ionicons name="restaurant" size={24} color={status === 'berlangsung' ? "white" : "#9ca3af"} /> :
                       <Ionicons name="barbell" size={24} color={status === 'berlangsung' ? "white" : "#9ca3af"} />}
                    </View>

                    {/* Info Tengah */}
                    <View style={tw`flex-1 justify-center`}>
                      <Text style={tw`font-bold text-lg mb-1 ${status === 'selesai' ? 'text-[#4ade80]' : status === 'berlangsung' ? 'text-white' : status === 'terlewat' ? 'text-[#f87171]' : 'text-gray-400'}`} numberOfLines={1}>
                        {plan.nama || 'Tanpa Nama'}
                      </Text>
                      <View style={tw`flex-row items-center gap-2`}>
                        <Ionicons name="time-outline" size={14} color={status === 'berlangsung' ? '#93c5fd' : '#6b7280'} />
                        <Text style={tw`text-xs ${status === 'berlangsung' ? 'text-[#93c5fd] font-bold' : 'text-gray-500'}`}>
                          {plan.waktu || '00:00'} • {plan.tipe === 'meal' ? 'Makan' : 'Latihan'}
                        </Text>
                      </View>
                    </View>

                    {/* Indikator Kanan */}
                    <View style={tw`ml-2 items-end justify-center min-w-[40px]`}>
                      {status === 'selesai' && <Ionicons name={isExpanded ? "chevron-up" : "chevron-down"} size={20} color="#4ade80" />}
                      {status === 'terlewat' && <Ionicons name="lock-closed" size={20} color="#f87171" />}
                      {status === 'belum' && <Ionicons name="lock-closed" size={20} color="#4b5563" />}
                      {status === 'berlangsung' && (
                        <View style={tw`items-end`}>
                          <Text style={tw`text-[10px] text-[#3b82f6] font-black uppercase tracking-widest`}>Aktif</Text>
                          <Text style={tw`text-lg font-black text-[#3b82f6] h-6`}>{arrowAnim}</Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>

                  {/* Accordion Galeri Horizontal Scroll */}
                  {status === 'selesai' && isExpanded && (
                    <View style={tw`px-4 pb-4 pt-2 border-t border-white/10`}>
                      <View style={tw`flex-row justify-between items-center mb-3`}>
                        <Text style={tw`text-[10px] text-[#4ade80] font-bold uppercase tracking-widest`}>Foto Bukti ({uploadedPhotos.length})</Text>
                        <TouchableOpacity onPress={() => uncheckPlan(plan.id, plan.tipe)} style={tw`bg-red-500/20 px-3 py-1 rounded-full border border-red-500/30`}>
                          <Text style={tw`text-[10px] text-red-400 font-bold`}>Batalkan Check-in</Text>
                        </TouchableOpacity>
                      </View>
                      
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={tw`flex-row`}>
                        {uploadedPhotos.map((photoPath: string, idx: number) => (
                          <TouchableOpacity 
                            key={idx} 
                            onPress={() => { setCurrentFullImage(getImageUrl(photoPath)); setFullImageVisible(true); }}
                            style={tw`mr-3 rounded-xl overflow-hidden border border-white/20`}
                          >
                            <Image source={{ uri: getImageUrl(photoPath) }} style={tw`w-20 h-20 bg-black/50`} resizeMode="cover" />
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {/* Legend / Keterangan Status */}
        {plans.length > 0 && (
          <View style={tw`flex-row flex-wrap justify-center gap-x-4 gap-y-2 mt-8 px-2 bg-[#1c2954] p-4 rounded-[20px] border border-white/5`}>
            <View style={tw`flex-row items-center`}><View style={tw`w-2.5 h-2.5 bg-[#3b82f6] rounded-full mr-1.5`} /><Text style={tw`text-[10px] text-gray-300 font-semibold`}>Aktif (Tap Upload)</Text></View>
            <View style={tw`flex-row items-center`}><View style={tw`w-2.5 h-2.5 bg-[#4ade80] rounded-full mr-1.5`} /><Text style={tw`text-[10px] text-gray-300 font-semibold`}>Selesai (Tap Galeri)</Text></View>
            <View style={tw`flex-row items-center`}><View style={tw`w-2.5 h-2.5 bg-[#f87171] rounded-full mr-1.5`} /><Text style={tw`text-[10px] text-gray-500`}>Terlewat (Terkunci)</Text></View>
            <View style={tw`flex-row items-center`}><View style={tw`w-2.5 h-2.5 bg-gray-500 rounded-full mr-1.5`} /><Text style={tw`text-[10px] text-gray-500`}>Belum (Terkunci)</Text></View>
          </View>
        )}
      </ScrollView>

      {/* --- MODAL UPLOAD BUKTI --- */}
      <Modal visible={uploadModalVisible} transparent animationType="slide">
        <View style={tw`flex-1 justify-end bg-black/80`}>
          <View style={tw`bg-[#1c2954] rounded-t-[32px] p-6 max-h-[85%] min-h-[60%] border-t border-white/10`}>
            <View style={tw`flex-row justify-between items-center mb-6`}>
              <View>
                <Text style={tw`text-white font-black text-2xl`}>Upload Bukti</Text>
                <Text style={tw`text-[#3b82f6] text-sm font-bold mt-1`}>{activePlan?.name}</Text>
              </View>
              <TouchableOpacity onPress={() => setUploadModalVisible(false)} style={tw`bg-white/10 p-2.5 rounded-full`}>
                <Ionicons name="close" size={24} color="white" />
              </TouchableOpacity>
            </View>

            <View style={tw`flex-row gap-3 mb-6`}>
              <TouchableOpacity onPress={takePhoto} style={tw`flex-1 bg-[#3b82f6]/20 border border-[#3b82f6]/50 py-4 rounded-[20px] items-center`}>
                <Ionicons name="camera" size={28} color="#60a5fa" />
                <Text style={tw`text-[#93c5fd] text-xs font-bold mt-2`}>Kamera</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={pickImage} style={tw`flex-1 bg-[#10b981]/20 border border-[#10b981]/50 py-4 rounded-[20px] items-center`}>
                <Ionicons name="images" size={28} color="#34d399" />
                <Text style={tw`text-[#6ee7b7] text-xs font-bold mt-2`}>Galeri</Text>
              </TouchableOpacity>
            </View>

            <Text style={tw`text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-3`}>Foto Terpilih ({selectedPhotos.length})</Text>
            {selectedPhotos.length === 0 ? (
              <View style={tw`flex-1 min-h-[120px] items-center justify-center border-2 border-dashed border-white/20 rounded-[20px] bg-[#0B1228] mb-6`}>
                <Ionicons name="cloud-upload-outline" size={40} color="#4b5563" />
                <Text style={tw`text-gray-500 mt-2 text-sm font-medium`}>Minimal 1 foto wajib di-upload</Text>
              </View>
            ) : (
              <ScrollView style={tw`flex-1 mb-6`}>
                <View style={tw`flex-row flex-wrap gap-3`}>
                  {selectedPhotos.map((photo, idx) => (
                    <View key={idx} style={tw`relative`}>
                      <Image source={{ uri: photo.uri }} style={tw`w-24 h-24 rounded-2xl border border-white/20`} />
                      <TouchableOpacity 
                        onPress={() => setSelectedPhotos(selectedPhotos.filter((_, i) => i !== idx))}
                        style={tw`absolute top-1 right-1 bg-red-500 rounded-full p-1 border border-white/50`}
                      >
                        <Ionicons name="close" size={12} color="white" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </ScrollView>
            )}

            <TouchableOpacity 
              onPress={handleCheckInSubmit} 
              disabled={selectedPhotos.length === 0 || isSubmitting}
              style={tw`${selectedPhotos.length > 0 ? 'bg-[#3b82f6]' : 'bg-gray-600'} py-4 rounded-[20px] flex-row justify-center items-center shadow-lg`}
            >
              {isSubmitting ? <ActivityIndicator color="white" /> : (
                <>
                  <Ionicons name="checkmark-done" size={22} color="white" style={tw`mr-2`} />
                  <Text style={tw`text-white font-bold text-base`}>Simpan Progres</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* --- MODAL FULLSCREEN IMAGE PREVIEW --- */}
      <Modal visible={fullImageVisible} transparent animationType="fade">
        <View style={tw`flex-1 bg-[#0B1228]/95 justify-center items-center`}>
          <TouchableOpacity onPress={() => setFullImageVisible(false)} style={tw`absolute top-12 right-6 z-50 p-3 bg-white/10 rounded-full backdrop-blur-md`}>
            <Ionicons name="close" size={28} color="white" />
          </TouchableOpacity>
          {currentFullImage && (
            <Image source={{ uri: currentFullImage }} style={tw`w-full h-[85%]`} resizeMode="contain" />
          )}
        </View>
      </Modal>

    </View>
  );
}