import type { FoodItem, GoalSetting, MealPlan, UserProfile, WorkoutPlan } from '../types';

export function hitungBMR(profile: UserProfile | null): number {
  if (!profile) return 0;
  if (profile.jenisKelamin === 'pria') return 10 * profile.beratBadan + 6.25 * profile.tinggiBadan - 5 * profile.umur + 5;
  return 10 * profile.beratBadan + 6.25 * profile.tinggiBadan - 5 * profile.umur - 161;
}

export function hitungTDEE(profile: UserProfile | null): number {
  if (!profile) return 0;
  const bmr = hitungBMR(profile);
  const multiplier: Record<string, number> = { sedentari: 1.2, ringan: 1.375, sedang: 1.55, aktif: 1.725, sangat_aktif: 1.9 };
  return Math.round(bmr * (multiplier[profile.tingkatAktivitas] || 1.2));
}

export function hitungBeratIdeal(profile: UserProfile | null): number {
  if (!profile) return 0;
  if (profile.jenisKelamin === 'pria') return Math.round((profile.tinggiBadan - 100) * 0.9);
  return Math.round((profile.tinggiBadan - 100) * 0.85);
}

export function hitungKaloriTarget(profile: UserProfile | null, goal: GoalSetting | null): number {
  if (!profile || !goal) return 0;
  const tdee = hitungTDEE(profile);
  if (goal.tipe === 'bulking') return tdee + 500;
  if (goal.tipe === 'cutting') return tdee - 500;
  return tdee;
}

export function hitungProteinTarget(profile: UserProfile | null, goal: GoalSetting | null): number {
  if (!profile || !goal) return 0;
  const multiplier = goal.tipe === 'bulking' ? 2.2 : goal.tipe === 'cutting' ? 2.0 : 1.8;
  return Math.round(profile.beratBadan * multiplier);
}

export function hitungKaloriMealPlan(mealPlan: MealPlan, foods: FoodItem[]): number {
  if (!mealPlan || !mealPlan.entries || !foods) return 0;
  return mealPlan.entries.reduce((total, entry) => {
    const food = foods.find((f) => f.id === entry.foodId);
    if (!food) return total;
    return total + (food.kaloriPer100g * entry.porsiGram) / 100;
  }, 0);
}

export function hitungProteinMealPlan(mealPlan: MealPlan, foods: FoodItem[]): number {
  if (!mealPlan || !mealPlan.entries || !foods) return 0;
  return mealPlan.entries.reduce((total, entry) => {
    const food = foods.find((f) => f.id === entry.foodId);
    if (!food) return total;
    return total + (food.proteinPer100g * entry.porsiGram) / 100;
  }, 0);
}

export function hitungBiayaMealPlan(mealPlan: MealPlan, foods: FoodItem[]): number {
  if (!mealPlan || !mealPlan.entries || !foods) return 0;
  return mealPlan.entries.reduce((total, entry) => {
    const food = foods.find((f) => f.id === entry.foodId);
    if (!food) return total;
    return total + (food.hargaPer100g * entry.porsiGram) / 100;
  }, 0);
}

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0);
}

export function cekKonflikWaktu(waktu1: string, durasi1: number, waktu2: string, durasi2: number): boolean {
  if (!waktu1 || !waktu2) return false;
  const [h1, m1] = waktu1.split(':').map(Number);
  const [h2, m2] = waktu2.split(':').map(Number);
  const start1 = h1 * 60 + m1;
  const end1 = start1 + durasi1;
  const start2 = h2 * 60 + m2;
  const end2 = start2 + durasi2;
  return start1 < end2 && start2 < end1;
}

export function getPlansForDay(dayOfWeek: number, mealPlans: MealPlan[], workoutPlans: WorkoutPlan[]) {
  const safeMealPlans = mealPlans || [];
  const safeWorkoutPlans = workoutPlans || [];
  
  const meals = safeMealPlans.filter((mp) => {
    const activeDays = mp.hariAktif || [];
    return mp.ulangiHarian || activeDays.length === 0 || activeDays.includes(dayOfWeek);
  });
  
  const workouts = safeWorkoutPlans.filter((wp) => {
    const activeDays = wp.hariAktif || [];
    return wp.ulangiHarian || activeDays.length === 0 || activeDays.includes(dayOfWeek);
  });
  
  return [
    ...meals.map((m) => ({ ...m, tipe: 'meal' as const })),
    ...workouts.map((w) => ({ ...w, tipe: 'workout' as const })),
  ].sort((a, b) => (a.waktu || '').localeCompare(b.waktu || ''));
}