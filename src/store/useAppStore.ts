import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import api from '../lib/api';
import type {
  UserProfile, GoalSetting, FoodItem, MealPlan, Exercise,
  WorkoutPlan, DailyProgress, DailyCheckItem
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
  waNotif: boolean;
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

  toggleDailyItem: (tanggal: string, planId: string, tipe: 'meal' | 'workout', photos?: any[]) => Promise<boolean>;
  toggleWaNotif: (status: boolean) => Promise<void>;

  generateAI: (options: any) => Promise<any>;
  applyAI: (aiData: any) => Promise<boolean>;
}

export const useAppStore = create<AppState>((set, get) => ({
  token: null, user: null, profile: null, goal: null, foods: [], mealPlans: [], exercises: [], workoutPlans: [], dailyProgress: [], waNotif: false, isLoading: false,

  checkLogin: async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (token) { set({ token }); await get().fetchAllData(); }
    } catch (e) {}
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
      Alert.alert('Gagal', error.response?.data?.message || 'Gagal mendaftar.');
      return false;
    }
  },

  logout: async () => {
    try { await api.post('auth/logout'); } catch (error) {} 
    finally {
      await AsyncStorage.removeItem('userToken');
      set({ token: null, user: null, profile: null, goal: null, foods: [], mealPlans: [], exercises: [], workoutPlans: [], dailyProgress: [], waNotif: false });
    }
  },

  fetchAllData: async () => {
    try {
      const [profRes, goalRes, foodRes, exRes, mpRes, wpRes, dpRes, userRes] = await Promise.allSettled([
        api.get('profile'), api.get('goal'), api.get('foods'), api.get('exercises'),
        api.get('meal-plans'), api.get('workout-plans'), api.get('daily-progress'), api.get('user/settings')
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
    } catch (error) {}
  },

  setProfile: async (p) => { try { await api.post('profile', p); set({ profile: p }); Alert.alert('Sukses', 'Profil disimpan.'); } catch (error: any) {} },
  setGoal: async (g) => { try { await api.post('goal', g); set({ goal: g }); Alert.alert('Sukses', 'Tujuan disimpan.'); } catch (error: any) {} },

  addFood: async (f) => { try { await api.post('foods', f); set((s) => ({ foods: [...(s.foods || []), f] })); } catch (e) {} },
  updateFood: async (id, f) => { try { await api.put(`foods/${id}`, f); set((s) => ({ foods: (s.foods || []).map((x) => x.id === id ? { ...x, ...f } : x) })); } catch (e) {} },
  deleteFood: async (id) => { try { await api.delete(`foods/${id}`); set((s) => ({ foods: (s.foods || []).filter((x) => x.id !== id) })); } catch (e) {} },

  addExercise: async (e) => { try { await api.post('exercises', e); set((s) => ({ exercises: [...(s.exercises || []), e] })); } catch (e) {} },
  updateExercise: async (id, e) => { try { await api.put(`exercises/${id}`, e); set((s) => ({ exercises: (s.exercises || []).map((x) => x.id === id ? { ...x, ...e } : x) })); } catch (e) {} },
  deleteExercise: async (id) => { try { await api.delete(`exercises/${id}`); set((s) => ({ exercises: (s.exercises || []).filter((x) => x.id !== id) })); } catch (e) {} },

  addMealPlan: async (m) => { try { await api.post('meal-plans', m); set((s) => ({ mealPlans: [...(s.mealPlans || []), m] })); } catch (e) {} },
  updateMealPlan: async (id, m) => { try { await api.put(`meal-plans/${id}`, m); set((s) => ({ mealPlans: (s.mealPlans || []).map((x) => x.id === id ? { ...x, ...m } : x) })); } catch (e) {} },
  deleteMealPlan: async (id) => { try { await api.delete(`meal-plans/${id}`); set((s) => ({ mealPlans: (s.mealPlans || []).filter((x) => x.id !== id) })); } catch (e) {} },

  addWorkoutPlan: async (w) => { try { await api.post('workout-plans', w); set((s) => ({ workoutPlans: [...(s.workoutPlans || []), w] })); } catch (e) {} },
  updateWorkoutPlan: async (id, w) => { try { await api.put(`workout-plans/${id}`, w); set((s) => ({ workoutPlans: (s.workoutPlans || []).map((x) => x.id === id ? { ...x, ...w } : x) })); } catch (e) {} },
  deleteWorkoutPlan: async (id) => { try { await api.delete(`workout-plans/${id}`); set((s) => ({ workoutPlans: (s.workoutPlans || []).filter((x) => x.id !== id) })); } catch (e) {} },

  toggleDailyItem: async (tanggal, planId, tipe, photos) => {
    try {
      const isMultipart = photos && photos.length > 0;
      let payload: any;
      let headers: any = {};

      if (isMultipart) {
        payload = new FormData();
        payload.append('date', tanggal);
        payload.append('plan_id', planId);
        payload.append('type', tipe);
        
        photos.forEach((photo) => {
          let filename = photo.uri.split('/').pop() || 'image.jpg';
          let match = /\.(\w+)$/.exec(filename);
          let mimeType = match ? `image/${match[1]}` : `image/jpeg`;
          
          payload.append('photos[]', { uri: photo.uri, name: filename, type: mimeType } as any);
        });
        headers['Content-Type'] = 'multipart/form-data';
      } else {
        payload = { date: tanggal, plan_id: planId, type: tipe };
      }

      const response = await api.post('daily-progress', payload, { headers });
      const uploadedPhotoUrls = response.data.data?.photos || [];

      set((s) => {
        const safeProgress = s.dailyProgress || [];
        const existing = safeProgress.find((d) => d.tanggal === tanggal);
        if (existing) {
          const itemIdx = (existing.items || []).findIndex((i) => i.planId === planId && i.tipe === tipe);
          let newItems: any[];
          if (itemIdx >= 0) {
            newItems = existing.items.map((item, i) => i === itemIdx ? { ...item, selesai: !item.selesai, waktuSelesai: !item.selesai ? new Date().toISOString() : undefined, photos: !item.selesai ? uploadedPhotoUrls : [] } : item);
          } else {
            newItems = [...(existing.items || []), { planId, tipe, selesai: true, waktuSelesai: new Date().toISOString(), photos: uploadedPhotoUrls }];
          }
          return { dailyProgress: safeProgress.map((d) => d.tanggal === tanggal ? { ...d, items: newItems } : d) };
        } else {
          return { dailyProgress: [...safeProgress, { tanggal, items: [{ planId, tipe, selesai: true, waktuSelesai: new Date().toISOString(), photos: uploadedPhotoUrls }] }] };
        }
      });
      return true;
    } catch (error: any) { 
      Alert.alert('Gagal', error.response?.data?.message || 'Gagal menyimpan progres.'); 
      return false;
    }
  },

  toggleWaNotif: async (status) => {
    const prevStatus = get().waNotif;
    set({ waNotif: status });
    try { await api.post('user/settings', { wa_notif: status }); } catch (error: any) { set({ waNotif: prevStatus }); }
  },

  generateAI: async (options) => {
    try { const res = await api.post('ai/generate', { profile: get().profile, goal: get().goal, options }); return res.data.data; } 
    catch (error: any) { Alert.alert('AI Error', error.response?.data?.message || 'Gagal menghasilkan rekomendasi.'); return null; }
  },

  applyAI: async (aiData) => {
    set({ isLoading: true });
    try { await api.post('ai/apply', aiData); await get().fetchAllData(); set({ isLoading: false }); Alert.alert('Berhasil', 'Rekomendasi AI sukses diaplikasikan!'); return true; } 
    catch (error: any) { set({ isLoading: false }); Alert.alert('Apply Error', error.response?.data?.message || 'Gagal menyimpan data.'); return false; }
  }
}));