import ScreenHeader from '@/components/ui/ScreenHeader';
import { Colors, Layout, Radius, Shadow, Spacing, Typography } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ExpoLinking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { useCart } from '../src/context/CartContext';
import { useAuth } from '../src/context/AuthContext';

type SavedAddress = {
  houseAddress?: string;
  area?: string;
  city?: string;
  phone?: string;
};

export default function CheckoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const {
    cartItems,
    getTotalPrice,
    placeOrder,
    createSafepaySession,
    verifySafepayPayment,
  } = useCart();
  
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [isPlacing, setIsPlacing] = useState(false);
  const [savedAddress, setSavedAddress] = useState<SavedAddress | null>(null);

  useEffect(() => {
    const loadSavedAddress = async () => {
      try {
        if (!user) return;
        const addressJson = await AsyncStorage.getItem(`deliveryAddress_${user.id}`);
        if (addressJson) {
          setSavedAddress(JSON.parse(addressJson) as SavedAddress);
        }
      } catch (error) {
        console.log('Could not load delivery address:', error);
      }
    };

    void loadSavedAddress();
  }, [user?.id]);

  const subtotal = getTotalPrice();
  const deliveryFee = 99;
  const total = subtotal + deliveryFee;

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      router.replace('/');
      return;
    }

    setIsPlacing(true);

    try {
      if (paymentMethod === 'Safepay') {
        const callbackUrl = ExpoLinking.createURL('safepay-return');
        const session = await createSafepaySession(callbackUrl, 'Delivery');
        const browserResult = await WebBrowser.openAuthSessionAsync(
          session.checkoutUrl,
          callbackUrl
        );

        const verification = await verifySafepayPayment(session.orderId, session.tracker);
        if (verification.verified && verification.order) {
          router.replace({
            pathname: '/order-success',
            params: { orderId: verification.order._id },
          });
        } else {
          Alert.alert(
            browserResult.type === 'success' ? 'Payment not confirmed' : 'Payment status pending',
            'Safepay has not confirmed this payment yet. The order will not be marked paid unless the backend Reporter verifies it.'
          );
        }
        return;
      }

      const order = await placeOrder('Delivery', 'Cash on Delivery');
      if (order) {
        router.replace({ pathname: '/order-success', params: { orderId: order._id } });
      } else {
        Alert.alert('Order Failed', 'The order could not be placed. Please try again.');
      }
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Network issue. Please try again.');
    } finally {
      setIsPlacing(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader title="Checkout" onBack={() => router.replace('/tabs/cart')} />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          <View style={styles.addressCard}>
            <Text style={styles.addressIcon}>📍</Text>
            <View style={styles.addressInfo}>
              <Text style={styles.addressTitle}>Home</Text>
              <Text style={styles.addressText}>
                {[savedAddress?.houseAddress, savedAddress?.area, savedAddress?.city]
                  .filter(Boolean)
                  .join(', ') || 'No delivery address saved'}
              </Text>
              {savedAddress?.phone ? (
                <Text style={styles.addressText}>{savedAddress.phone}</Text>
              ) : null}
            </View>
            <TouchableOpacity onPress={() => router.push('/address')} activeOpacity={0.7}>
              <Text style={styles.changeText}>Change</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          
          <TouchableOpacity
            style={[styles.paymentCard, paymentMethod === 'Cash on Delivery' && styles.paymentCardSelected]}
            onPress={() => setPaymentMethod('Cash on Delivery')}
            activeOpacity={0.8}
          >
            <View style={[styles.radio, paymentMethod === 'Cash on Delivery' && styles.radioSelected]}>
              {paymentMethod === 'Cash on Delivery' && <View style={styles.radioInner} />}
            </View>
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentTitle}>Cash on Delivery</Text>
              <Text style={styles.paymentSubtext}>Pay when your order arrives</Text>
            </View>
            <Text style={styles.paymentEmoji}>💵</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.paymentCard, paymentMethod === 'Safepay' && styles.paymentCardSelected]}
            onPress={() => setPaymentMethod('Safepay')}
            activeOpacity={0.8}
          >
            <View style={[styles.radio, paymentMethod === 'Safepay' && styles.radioSelected]}>
              {paymentMethod === 'Safepay' && <View style={styles.radioInner} />}
            </View>
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentTitle}>Safepay</Text>
              <Text style={styles.paymentSubtext}>Secure sandbox checkout</Text>
            </View>
            <Text style={styles.paymentEmoji}>💳</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Order</Text>
          <View style={styles.orderCard}>
            {cartItems.map((item) => (
              <View key={item._id} style={styles.orderItem}>
                <Text style={styles.orderEmoji}>{item.emoji}</Text>
                <View style={styles.orderInfo}>
                  <Text style={styles.orderName}>{item.name}</Text>
                  <Text style={styles.orderQuantity}>Qty: {item.quantity}</Text>
                </View>
                <Text style={styles.orderPrice}>Rs. {item.price * item.quantity}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Price Details</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>Rs. {subtotal}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery Fee</Text>
            <Text style={styles.summaryValue}>Rs. {deliveryFee}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>Rs. {total}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.placeOrderButton, (cartItems.length === 0 || isPlacing) && { opacity: 0.7 }]}
          onPress={handlePlaceOrder}
          activeOpacity={0.85}
          disabled={cartItems.length === 0 || isPlacing}
        >
          {isPlacing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.placeOrderText}>Place Order • Rs. {total}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl, paddingBottom: Spacing.huge },
  section: { marginBottom: Spacing.xxl },
  sectionTitle: { ...Typography.h2, marginBottom: Spacing.md },
  addressCard: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.lg, flexDirection: 'row', alignItems: 'center', ...Shadow.L1 },
  addressIcon: { fontSize: 28, marginRight: Spacing.md },
  addressInfo: { flex: 1 },
  addressTitle: { ...Typography.h3, fontSize: 15 },
  addressText: { ...Typography.meta, fontSize: 12, marginTop: 4 },
  changeText: { ...Typography.h3, fontSize: 13, color: Colors.primary },
  paymentCard: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.lg, marginBottom: Spacing.md, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: Colors.border, ...Shadow.L1 },
  paymentCardSelected: { borderColor: Colors.primary, borderWidth: 2, backgroundColor: Colors.primaryTint },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: Colors.textLight, alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: Colors.primary },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
  paymentInfo: { flex: 1, marginLeft: Spacing.md },
  paymentTitle: { ...Typography.h3, fontSize: 15 },
  paymentSubtext: { ...Typography.meta, fontSize: 12, marginTop: 2 },
  paymentEmoji: { fontSize: 24 },
  orderCard: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.lg, ...Shadow.L1 },
  orderItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  orderEmoji: { fontSize: 25, width: 40 },
  orderInfo: { flex: 1 },
  orderName: { ...Typography.body, fontWeight: '700' },
  orderQuantity: { ...Typography.meta, fontSize: 12, marginTop: 2 },
  orderPrice: { ...Typography.body, fontWeight: '800' },
  summaryCard: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.xl, marginBottom: Spacing.xl, ...Shadow.L2 },
  summaryTitle: { ...Typography.h3, marginBottom: Spacing.lg },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.md },
  summaryLabel: { ...Typography.body, color: Colors.textSecondary },
  summaryValue: { ...Typography.body, fontWeight: '600' },
  divider: { height: 1, backgroundColor: Colors.divider, marginVertical: Spacing.sm },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.sm },
  totalLabel: { ...Typography.h2, fontSize: 18 },
  totalValue: { ...Typography.price, fontSize: 22 },
  placeOrderButton: { height: Layout.buttonHeight, borderRadius: Radius.lg, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', ...Shadow.L3 },
  placeOrderText: { color: Colors.white, fontSize: 16, fontWeight: '800' },
});