import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const api = axios.create({
  baseURL: 'https://fittracker.devvisartikamovement.org/api/', 
  timeout: 120000, // Waktu tunggu tetap 2 menit agar AI aman
});

// INTERCEPTOR REQUEST: Selalu tempelkan token ke setiap request
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// INTERCEPTOR RESPONSE: MENCEGAH AUTO-LOGOUT
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Apapun error yang terjadi (jaringan putus, server gangguan, dll),
    // aplikasi TIDAK AKAN PERNAH menghapus token dari AsyncStorage.
    // User akan tetap berada di dalam aplikasi selamanya sampai klik Logout.
    
    return Promise.reject(error);
  }
);

export default api;