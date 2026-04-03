import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { create } from 'zustand';
import api from '../lib/api';
import type {
  DailyCheckItem,
  DailyProgress,
  Exercise,
  FoodItem,
  GoalSetting,
  MealPlan,
  UserProfile,
  WorkoutPlan
} from '../types';

interface AppState {
  token: string | null;
  user: any | null;
  profile: UserProfile | null;
  goal: GoalSetting | null;
  foods: FoodItem[];
  mealPlans: MealPlan[];
  exercises: Exercise[];
  workoutPlans: WorkoutPlan[];
  dailyProgress: DailyProgress[];
  waNotif: boolean; // State baru untuk Notifikasi WA
  isLoading: boolean;

  checkLogin: () => Promise<void>;
  login: (data: any) => Promise<boolean>;
  register: (data: any) => Promise<boolean>;
  logout: () => Promise<void>;

  fetchAllData: () => Promise<void>;
  setProfile: (p: UserProfile) => Promise<void>;
  setGoal: (g: GoalSetting) => Promise<void>;

  addFood: (f: FoodItem) => Promise<void>;
  updateFood: (id: string, f: Partial<FoodItem>) => Promise<void>;
  deleteFood: (id: string) => Promise<void>;

  addExercise: (e: Exercise) => Promise<void>;
  updateExercise: (id: string, e: Partial<Exercise>) => Promise<void>;
  deleteExercise: (id: string) => Promise<void>;

  addMealPlan: (m: MealPlan) => Promise<void>;
  updateMealPlan: (id: string, m: Partial<MealPlan>) => Promise<void>;
  deleteMealPlan: (id: string) => Promise<void>;

  addWorkoutPlan: (w: WorkoutPlan) => Promise<void>;
  updateWorkoutPlan: (id: string, w: Partial<WorkoutPlan>) => Promise<void>;
  deleteWorkoutPlan: (id: string) => Promise<void>;

  toggleDailyItem: (tanggal: string, planId: string, tipe: 'meal' | 'workout') => Promise<void>;
  toggleWaNotif: (status: boolean) => Promise<void>; // Fungsi baru update WA
}

export const useAppStore = create<AppState>((set, get) => ({
  token: null,
  user: null,
  profile: null,
  goal: null,
  foods: [],
  mealPlans: [],
  exercises: [],
  workoutPlans: [],
  dailyProgress: [],
  waNotif: false,
  isLoading: false,

  checkLogin: async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (token) {
        set({ token });
        await get().fetchAllData();
      }
    } catch (e) {
      console.log('Error checking token', e);
    }
  },

  login: async (data) => {
    set({ isLoading: true });
    try {
      const res = await api.post('auth/login', data);
      const { token, user } = res.data.data;
      await AsyncStorage.setItem('userToken', token);
      set({ token, user, isLoading: false });
      await get().fetchAllData();
      return true;
    } catch (error: any) {
      set({ isLoading: false });
      Alert.alert('Login Gagal', error.response?.data?.message || 'Terjadi kesalahan sistem.');
      return false;
    }
  },

  register: async (data) => {
    set({ isLoading: true });
    try {
      await api.post('auth/register', data);
      set({ isLoading: false });
      Alert.alert('Sukses', 'Registrasi berhasil! Silakan login.');
      return true;
    } catch (error: any) {
      set({ isLoading: false });
      Alert.alert('Registrasi Gagal', error.response?.data?.message || 'Gagal mendaftar.');
      return false;
    }
  },

  logout: async () => {
    try {
      await api.post('auth/logout');
    } catch (error) {
      console.log('Server logout failed, clearing local session anyway.');
    } finally {
      await AsyncStorage.removeItem('userToken');
      set({ token: null, user: null, profile: null, goal: null, foods: [], mealPlans: [], exercises: [], workoutPlans: [], dailyProgress: [], waNotif: false });
    }
  },

  fetchAllData: async () => {
    try {
      // Tambahkan request setting user (WA) ke dalam antrian load
      const [profRes, goalRes, foodRes, exRes, mpRes, wpRes, dpRes, userRes] = await Promise.allSettled([
        api.get('profile'),
        api.get('goal'),
        api.get('foods'),
        api.get('exercises'),
        api.get('meal-plans'),
        api.get('workout-plans'),
        api.get('daily-progress'),
        api.get('user/settings') // Fetch setting WA
      ]);

      set({
        profile: profRes.status === 'fulfilled' && profRes.value.data.data ? profRes.value.data.data : null,
        goal: goalRes.status === 'fulfilled' && goalRes.value.data.data ? goalRes.value.data.data : null,
        foods: foodRes.status === 'fulfilled' ? (foodRes.value.data.data || []) : [],
        exercises: exRes.status === 'fulfilled' ? (exRes.value.data.data || []) : [],
        mealPlans: mpRes.status === 'fulfilled' ? (mpRes.value.data.data || []) : [],
        workoutPlans: wpRes.status === 'fulfilled' ? (wpRes.value.data.data || []) : [],
        dailyProgress: dpRes.status === 'fulfilled' ? (dpRes.value.data.data || []) : [],
        waNotif: userRes.status === 'fulfilled' ? (userRes.value.data.data?.wa_notif || false) : false
      });
    } catch (error) {
      console.log('Error fetching initial data', error);
    }
  },

  setProfile: async (p) => {
    try {
      await api.post('profile', p);
      set({ profile: p });
      Alert.alert('Sukses', 'Profil berhasil disimpan.');
    } catch (error: any) { Alert.alert('Error', error.response?.data?.message || 'Terjadi kesalahan.'); }
  },

  setGoal: async (g) => {
    try {
      await api.post('goal', g);
      set({ goal: g });
      Alert.alert('Sukses', 'Tujuan berhasil disimpan.');
    } catch (error: any) { Alert.alert('Error', error.response?.data?.message || 'Terjadi kesalahan.'); }
  },

  addFood: async (f) => {
    try {
      await api.post('foods', f);
      set((s) => ({ foods: [...(s.foods || []), f] }));
    } catch (error: any) { Alert.alert('Error', 'Gagal tambah makanan.'); }
  },
  updateFood: async (id, f) => {
    try {
      await api.put(`foods/${id}`, f);
      set((s) => ({ foods: (s.foods || []).map((x) => x.id === id ? { ...x, ...f } : x) }));
    } catch (error: any) { Alert.alert('Error', 'Gagal edit makanan.'); }
  },
  deleteFood: async (id) => {
    try {
      await api.delete(`foods/${id}`);
      set((s) => ({ foods: (s.foods || []).filter((x) => x.id !== id) }));
    } catch (error: any) { Alert.alert('Error', 'Gagal hapus makanan.'); }
  },

  addExercise: async (e) => {
    try {
      await api.post('exercises', e);
      set((s) => ({ exercises: [...(s.exercises || []), e] }));
    } catch (error: any) { Alert.alert('Error', 'Gagal tambah latihan.'); }
  },
  updateExercise: async (id, e) => {
    try {
      await api.put(`exercises/${id}`, e);
      set((s) => ({ exercises: (s.exercises || []).map((x) => x.id === id ? { ...x, ...e } : x) }));
    } catch (error: any) { Alert.alert('Error', 'Gagal edit latihan.'); }
  },
  deleteExercise: async (id) => {
    try {
      await api.delete(`exercises/${id}`);
      set((s) => ({ exercises: (s.exercises || []).filter((x) => x.id !== id) }));
    } catch (error: any) { Alert.alert('Error', 'Gagal hapus latihan.'); }
  },

  addMealPlan: async (m) => {
    try {
      await api.post('meal-plans', m);
      set((s) => ({ mealPlans: [...(s.mealPlans || []), m] }));
    } catch (error: any) { Alert.alert('Error', 'Gagal tambah jadwal makan.'); }
  },
  updateMealPlan: async (id, m) => {
    try {
      await api.put(`meal-plans/${id}`, m);
      set((s) => ({ mealPlans: (s.mealPlans || []).map((x) => x.id === id ? { ...x, ...m } : x) }));
    } catch (error: any) { Alert.alert('Error', 'Gagal edit jadwal makan.'); }
  },
  deleteMealPlan: async (id) => {
    try {
      await api.delete(`meal-plans/${id}`);
      set((s) => ({ mealPlans: (s.mealPlans || []).filter((x) => x.id !== id) }));
    } catch (error: any) { Alert.alert('Error', 'Gagal hapus jadwal makan.'); }
  },

  addWorkoutPlan: async (w) => {
    try {
      await api.post('workout-plans', w);
      set((s) => ({ workoutPlans: [...(s.workoutPlans || []), w] }));
    } catch (error: any) { Alert.alert('Error', 'Gagal tambah jadwal latihan.'); }
  },
  updateWorkoutPlan: async (id, w) => {
    try {
      await api.put(`workout-plans/${id}`, w);
      set((s) => ({ workoutPlans: (s.workoutPlans || []).map((x) => x.id === id ? { ...x, ...w } : x) }));
    } catch (error: any) { Alert.alert('Error', 'Gagal edit jadwal latihan.'); }
  },
  deleteWorkoutPlan: async (id) => {
    try {
      await api.delete(`workout-plans/${id}`);
      set((s) => ({ workoutPlans: (s.workoutPlans || []).filter((x) => x.id !== id) }));
    } catch (error: any) { Alert.alert('Error', 'Gagal hapus jadwal latihan.'); }
  },

  toggleDailyItem: async (tanggal, planId, tipe) => {
    try {
      await api.post('daily-progress', { date: tanggal, plan_id: planId, type: tipe });
      set((s) => {
        const safeProgress = s.dailyProgress || [];
        const existing = safeProgress.find((d) => d.tanggal === tanggal);
        if (existing) {
          const itemIdx = (existing.items || []).findIndex((i) => i.planId === planId && i.tipe === tipe);
          let newItems: DailyCheckItem[];
          if (itemIdx >= 0) {
            newItems = existing.items.map((item, i) =>
              i === itemIdx ? { ...item, selesai: !item.selesai, waktuSelesai: !item.selesai ? new Date().toISOString() : undefined } : item
            );
          } else {
            newItems = [...(existing.items || []), { planId, tipe, selesai: true, waktuSelesai: new Date().toISOString() }];
          }
          return { dailyProgress: safeProgress.map((d) => d.tanggal === tanggal ? { ...d, items: newItems } : d) };
        } else {
          return {
            dailyProgress: [...safeProgress, {
              tanggal,
              items: [{ planId, tipe, selesai: true, waktuSelesai: new Date().toISOString() }]
            }]
          };
        }
      });
    } catch (error: any) {
      Alert.alert('Error', 'Gagal menyimpan progres.');
    }
  },

  // === Fungsi Update Toggle WhatsApp ===
  toggleWaNotif: async (status) => {
    // Optimistic Update (Ubah UI langsung agar terasa cepat)
    const prevStatus = get().waNotif;
    set({ waNotif: status });
    try {
      await api.post('user/settings', { wa_notif: status });
    } catch (error: any) {
      // Revert jika gagal (kembalikan ke awal)
      set({ waNotif: prevStatus });
      Alert.alert('Error', error.response?.data?.message || 'Gagal mengubah pengaturan WhatsApp. Silakan periksa koneksi internet Anda.');
    }
  }
}));