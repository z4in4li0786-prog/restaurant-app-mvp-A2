import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// SnapDeploy par deploy hone ke baad ka URL (apna exact URL yahan daalein)
// Note: URL ke aakhir mein /api lagana zaroori hai
const BASE_URL = 'https://restaurant-app-mvp-a-34be2.containers.snapdeploy.app/api';

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 15000, // 15 sec wait karega (cold start ke liye achha hai)
  headers: {
    'Content-Type': 'application/json',
  },
});

client.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('restaurantGoToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.log('Token fetch error:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    console.log('❌ ASAL ERROR:', error.message); 
    
    if (error.response && error.response.status === 401) {
      console.log('Unauthorized! Token might be expired.');
    }
    return Promise.reject(error);
  }
);

export default client;