import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Platform } from 'react-native';

// Aapka IP bilkul sahi hai
const LOCAL_IP = '10.155.201.241';

const BASE_URL = Platform.OS === 'web' 
  ? 'http://localhost:5000/api' 
  : `http://${LOCAL_IP}:5000/api`;

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 15000, // <-- 1. Sirf yeh add kiya hai (15 sec wait karega)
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
    // 2. Yeh line add ki hai taake asal error PC par nazar aaye
    console.log('❌ ASAL ERROR:', error.message); 
    
    if (error.response && error.response.status === 401) {
      console.log('Unauthorized! Token might be expired.');
    }
    return Promise.reject(error);
  }
);

export default client;