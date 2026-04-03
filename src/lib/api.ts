import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Alert } from 'react-native';

const api = axios.create({
  baseURL: 'https://fittracker.devvisartikamovement.org/api/', // Mengarah ke hosting Anda
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor: Otomatis menyisipkan Token Bearer di setiap request jika user sudah login
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    } catch (error) {
      return config;
    }
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor untuk menangani error jaringan global
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      Alert.alert('Network Error', 'Gagal terhubung ke server. Periksa koneksi internet Anda.');
    } else if (error.response.status === 401) {
      // Jika token expired / tidak valid
      AsyncStorage.removeItem('userToken');
    }
    return Promise.reject(error);
  }
);

export default api;