import { Colors, Radius, Shadow, Spacing, Typography } from '@/constants/theme';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCart } from '../../src/context/CartContext';

export default function OrdersScreen() {
  const { orders, verifySafepayPayment, loadOrders } = useCart();
  const insets = useSafeAreaInsets();
  const [verifyingOrderId, setVerifyingOrderId] = useState<string | null>(null);
  const verificationInProgress = useRef(false);

  const retryVerification = async (orderId: string, tracker: string) => {
    if (verificationInProgress.current || !tracker) return;

    verificationInProgress.current = true;
    setVerifyingOrderId(orderId);
    try {
      const result = await verifySafepayPayment(orderId, tracker, false);
      if (result.verified) {
        Alert.alert('Payment Verified', 'Safepay confirmed payment. Your order is now paid.');
      } else {
        Alert.alert('Payment Pending', 'Safepay has not confirmed payment yet. Your order remains pending.');
      }
    } catch {
      Alert.alert('Verification Failed', 'Could not verify payment right now. Please try again.');
    } finally {
      await loadOrders();
      verificationInProgress.current = false;
      setVerifyingOrderId(null);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Orders</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {orders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}><Text style={styles.emptyEmoji}>📦</Text></View>
            <Text style={styles.emptyTitle}>No orders yet</Text>
            <Text style={styles.emptyText}>Your completed orders will appear here.</Text>
            <TouchableOpacity style={styles.browseButton} onPress={() => router.replace('/tabs')} activeOpacity={0.85}>
              <Text style={styles.browseButtonText}>Browse Restaurants</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Text style={styles.ordersCount}>{orders.length} {orders.length === 1 ? 'Order' : 'Orders'}</Text>
            {orders.map((order) => (
              <View key={order._id} style={styles.orderCard}>
                <View style={styles.orderHeader}>
                  <View>
                    <Text style={styles.restaurantName}>Order {order._id.slice(-6)}</Text>
                    <Text style={styles.orderId}>{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Recent'}</Text>
                  </View>
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>{order.status}</Text>
                  </View>
                </View>

                <View style={styles.divider} />

                {/* Yahan index use kiya hai taake red warning khatam ho jaye */}
                {order.items.map((item, index) => (
                  <View key={index} style={styles.itemRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                      <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
                    </View>
                    <Text style={styles.itemPrice}>Rs. {item.price * item.quantity}</Text>
                  </View>
                ))}

                <View style={styles.divider} />

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Type</Text>
                  <Text style={styles.detailValue}>{order.orderType || 'Standard'}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Payment</Text>
                  <Text style={styles.detailValue}>
                    {order.paymentMethod || 'Cash on Delivery'}
                    {order.paymentMethod === 'Safepay'
                      ? ` · ${order.paymentStatus === 'paid' ? 'PAID' : order.paymentStatus || 'pending'}`
                      : ''}
                  </Text>
                </View>

                {order.paymentMethod === 'Safepay' &&
                  order.paymentStatus === 'paid' &&
                  order.safepayEnvironment === 'sandbox' && (
                    <View style={styles.sandboxPaymentBanner}>
                      <Text style={styles.sandboxPaymentLabel}>SANDBOX PAYMENT</Text>
                      <Text style={styles.sandboxPaymentText}>
                        Paid successfully using Safepay Sandbox (Test Mode)
                      </Text>
                    </View>
                  )}

                {order.paymentMethod === 'Safepay' && order.paymentStatus === 'pending' && (
                  <>
                    <TouchableOpacity
                      style={[
                        styles.retryButton,
                        (verifyingOrderId !== null || !order.safepayTracker) && styles.retryButtonDisabled,
                      ]}
                      onPress={() => {
                        if (order.safepayTracker) {
                          void retryVerification(order._id, order.safepayTracker);
                        }
                      }}
                      disabled={verifyingOrderId !== null || !order.safepayTracker}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.retryButtonText}>
                        {verifyingOrderId === order._id ? 'Checking Payment...' : 'Retry Verification'}
                      </Text>
                    </TouchableOpacity>
                    {!order.safepayTracker && (
                      <Text style={styles.retryHelpText}>
                        Verification is unavailable because this order has no saved Safepay tracker.
                      </Text>
                    )}
                  </>
                )}

                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Total</Text>
                  <Text style={styles.totalValue}>Rs. {order.totalAmount}</Text>
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg, paddingBottom: Spacing.md },
  headerTitle: { ...Typography.h1 },
  content: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing.huge },
  ordersCount: { ...Typography.meta, marginBottom: Spacing.md },
  orderCard: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.lg, marginBottom: Spacing.lg, ...Shadow.L1 },
  orderHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  restaurantName: { ...Typography.h3 },
  orderId: { ...Typography.meta, fontSize: 12, marginTop: 2 },
  statusBadge: { backgroundColor: Colors.warningLight, borderRadius: Radius.round, paddingHorizontal: Spacing.md, paddingVertical: 6 },
  statusText: { ...Typography.micro, color: Colors.warning, textTransform: 'capitalize' },
  divider: { height: 1, backgroundColor: Colors.divider, marginVertical: Spacing.md },
  itemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  itemEmoji: { width: 38, fontSize: 24 },
  itemInfo: { flex: 1, marginRight: Spacing.sm },
  itemName: { ...Typography.body, fontWeight: '700' },
  itemQuantity: { ...Typography.meta, fontSize: 11, marginTop: 2 },
  itemPrice: { ...Typography.body, fontWeight: '700' },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
  detailLabel: { ...Typography.meta, fontSize: 12 },
  detailValue: { ...Typography.meta, fontSize: 12, color: Colors.text, fontWeight: '600' },
  sandboxPaymentBanner: { width: '100%', backgroundColor: Colors.successLight, borderColor: Colors.success, borderWidth: 1, borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.sm },
  sandboxPaymentLabel: { ...Typography.body, fontSize: 15, fontWeight: '800', letterSpacing: 0.3, color: Colors.success },
  sandboxPaymentText: { ...Typography.meta, color: Colors.success, marginTop: Spacing.xs, lineHeight: 18 },
  retryButton: { backgroundColor: Colors.primary, borderRadius: Radius.lg, paddingVertical: Spacing.md, alignItems: 'center', marginTop: Spacing.sm },
  retryButtonDisabled: { opacity: 0.55 },
  retryButtonText: { color: Colors.white, fontSize: 14, fontWeight: '700' },
  retryHelpText: { ...Typography.meta, color: Colors.warning, marginTop: Spacing.sm },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.sm },
  totalLabel: { ...Typography.h3 },
  totalValue: { ...Typography.price, fontSize: 18 },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 80 },
  emptyIconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.xl },
  emptyEmoji: { fontSize: 45 },
  emptyTitle: { ...Typography.h2 },
  emptyText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.sm, marginBottom: Spacing.xl },
  browseButton: { backgroundColor: Colors.primary, borderRadius: Radius.lg, paddingHorizontal: Spacing.xxl, paddingVertical: Spacing.md, ...Shadow.L3 },
  browseButtonText: { color: Colors.white, fontSize: 14, fontWeight: '800' },
});