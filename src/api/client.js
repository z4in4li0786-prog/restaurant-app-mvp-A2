import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// Note: Agar aap mobile (Expo Go) par test kar rahe hain toh 'localhost' ki jagah apne PC ka IP address likhein
// Jaise: 'http://192.168.1.5:5000/api'
const BASE_URL = 'http://10.220.206.241:5000/api';

const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Har request se pehle token attach karein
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

// Response Interceptor: Agar token expire ho jaye (401) toh user ko logout kar dein
client.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && error.response.status === 401) {
      console.log('Unauthorized! Token might be expired.');
      // Yahan aap chahein toh AsyncStorage clear kar sakte hain
    }
    return Promise.reject(error);
  }
);

export default client;