import { useRouter } from 'expo-router';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Layout, Radius, Shadow, Spacing, Typography } from '@/constants/theme';
import { useCart } from '../../src/context/CartContext';

export default function CartTab() {
  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    getTotalPrice,
  } = useCart();
  
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const subtotal = getTotalPrice();
  const deliveryFee = cartItems.length > 0 ? 99 : 0;
  const total = subtotal + deliveryFee;

  if (cartItems.length === 0) {
    return (
      <View style={[styles.emptyContainer, { paddingTop: insets.top }]}>
        <View style={styles.emptyIconCircle}>
          <Text style={styles.emptyEmoji}>🛒</Text>
        </View>
        <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
        <Text style={styles.emptySubtitle}>
          Add some delicious food to get started.
        </Text>
        <TouchableOpacity
          style={styles.browseBtn}
          onPress={() => router.push('/tabs/menu')}
          activeOpacity={0.8}
        >
          <Text style={styles.browseBtnText}>Browse Menu</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.title}>My Cart</Text>

        <View style={styles.itemsContainer}>
          {cartItems.map((item) => (
            <View key={item._id} style={styles.card}>
              <View style={styles.itemEmojiContainer}>
                <Text style={styles.emoji}>{item.emoji}</Text>
              </View>
              
              <View style={styles.info}>
                <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.price}>Rs. {item.price}</Text>
                <TouchableOpacity onPress={() => removeFromCart(item._id)}>
                  <Text style={styles.removeText}>Remove</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.qtyBox}>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => decreaseQuantity(item._id)}
                >
                  <Text style={styles.qtyText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.qtyNumber}>{item.quantity}</Text>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => increaseQuantity(item._id)}
                >
                  <Text style={styles.qtyText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Order Summary</Text>
          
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

        {/* YAHAN CHANGE HUA HAI: Ab yeh seedha Checkout par le jayega */}
        <TouchableOpacity
          style={styles.orderBtn}
          onPress={() => router.push('/checkout')}
          activeOpacity={0.85}
        >
          <Text style={styles.orderBtnText}>Proceed to Checkout</Text>
        </TouchableOpacity>
        
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl, paddingBottom: Spacing.huge },
  title: { ...Typography.h1, marginBottom: Spacing.xl },
  itemsContainer: { marginBottom: Spacing.xl },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadow.L1,
  },
  itemEmojiContainer: {
    width: 64,
    height: 64,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 30 },
  info: { flex: 1, marginLeft: Spacing.md, marginRight: Spacing.sm },
  name: { ...Typography.h3, fontSize: 15 },
  price: { ...Typography.price, fontSize: 14, marginTop: 4, marginBottom: 6 },
  removeText: { ...Typography.meta, fontSize: 12, color: Colors.error, fontWeight: '600' },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: Radius.round,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: Radius.round,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.L1,
  },
  qtyText: { fontSize: 18, color: Colors.primary, fontWeight: '600', lineHeight: 20, marginTop: -2 },
  qtyNumber: { minWidth: 28, textAlign: 'center', ...Typography.h3, fontSize: 14 },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
    ...Shadow.L2,
  },
  summaryTitle: { ...Typography.h3, marginBottom: Spacing.lg },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.md },
  summaryLabel: { ...Typography.body, color: Colors.textSecondary },
  summaryValue: { ...Typography.body, fontWeight: '600' },
  divider: { height: 1, backgroundColor: Colors.divider, marginVertical: Spacing.sm },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.sm },
  totalLabel: { ...Typography.h2, fontSize: 18 },
  totalValue: { ...Typography.price, fontSize: 22 },
  orderBtn: {
    height: Layout.buttonHeight,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.L3,
  },
  orderBtnText: { color: Colors.white, fontSize: 16, fontWeight: '800' },
  emptyContainer: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  emptyIconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.xl },
  emptyEmoji: { fontSize: 45 },
  emptyTitle: { ...Typography.h1, fontSize: 22, marginBottom: Spacing.sm },
  emptySubtitle: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', marginBottom: Spacing.xxl },
  browseBtn: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.xxl, paddingVertical: Spacing.lg, borderRadius: Radius.lg, ...Shadow.L3 },
  browseBtnText: { color: Colors.white, fontSize: 15, fontWeight: '800' },
});