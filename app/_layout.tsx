import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../src/context/AuthContext';
import { CartProvider } from '../src/context/CartContext';
import { FavoritesProvider } from '../src/context/FavoritesContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CartProvider>
          <FavoritesProvider>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="login" />
              <Stack.Screen name="signup" />
              <Stack.Screen name="tabs" />
              <Stack.Screen name="checkout" />
              <Stack.Screen name="order-success" />
              <Stack.Screen name="edit-profile" />
              <Stack.Screen name="address" />
              <Stack.Screen name="explore" />
              <Stack.Screen name="restaurant" />
              {/* orders aur favorites yahan se hata diye hain */}
            </Stack>
          </FavoritesProvider>
        </CartProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}