export interface UserProfile {
  nama: string;
  umur: number;
  tinggiBadan: number; // cm
  beratBadan: number; // kg
  jenisKelamin: 'pria' | 'wanita';
  tingkatAktivitas: 'sedentari' | 'ringan' | 'sedang' | 'aktif' | 'sangat_aktif';
}

export interface GoalSetting {
  tipe: 'bulking' | 'cutting' | 'keduanya';
  beratTarget: number; // kg, auto or manual
  tanggalMulai: string; // ISO date
  durasiMinggu: number;
  tanggalSelesai: string; // auto-calculated
  kaloriHarian: number; // auto-calculated
  proteinHarian: number; // auto-calculated
}

export interface FoodItem {
  id: string;
  nama: string;
  kaloriPer100g: number;
  proteinPer100g: number;
  hargaPer100g: number; // Rp
}

export interface MealEntry {
  id: string;
  foodId: string;
  porsiGram: number;
}

export interface MealPlan {
  id: string;
  nama: string; // e.g. "Sarapan", "Makan Siang"
  waktu: string; // HH:mm
  durasiMenit: number;
  entries: MealEntry[];
  hariAktif: number[]; // 0=Minggu..6=Sabtu, empty = setiap hari
  ulangiHarian: boolean;
}

export interface Exercise {
  id: string;
  nama: string;
}

export interface WorkoutEntry {
  id: string;
  exerciseId: string;
  sets: number;
  reps: number;
}

export interface WorkoutPlan {
  id: string;
  nama: string;
  waktu: string; // HH:mm
  durasiMenit: number;
  entries: WorkoutEntry[];
  hariAktif: number[]; // 0=Minggu..6=Sabtu
  ulangiHarian: boolean;
}

export interface DailyCheckItem {
  planId: string;
  tipe: 'meal' | 'workout';
  selesai: boolean;
  waktuSelesai?: string; // ISO datetime
}

export interface DailyProgress {
  tanggal: string; // YYYY-MM-DD
  items: DailyCheckItem[];
}