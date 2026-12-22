import { Colors, Layout, Radius, Shadow, Spacing, Typography } from '@/constants/theme';
import { router, useLocalSearchParams } from 'expo-router';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function OrderSuccessScreen() {
  const { orderId } = useLocalSearchParams<{ orderId?: string }>();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.content}>
        
        <View style={styles.successCircle}>
          <Text style={styles.checkmark}>✓</Text>
        </View>

        <Text style={styles.title}>Order Placed!</Text>
        <Text style={styles.subtitle}>
          Your order has been received and is now being prepared.
        </Text>

        <View style={styles.orderCard}>
          <Text style={styles.orderLabel}>Order Number</Text>
          <Text style={styles.orderId}>{orderId || '#RG-000000'}</Text>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>🍛</Text>
            <View>
              <Text style={styles.restaurantName}>Spice Garden</Text>
              <Text style={styles.deliveryText}>Estimated delivery</Text>
              <Text style={styles.deliveryTime}>25–35 minutes</Text>
            </View>
          </View>
        </View>

        <View style={styles.messageBox}>
          <Text style={styles.messageIcon}>🚴</Text>
          <Text style={styles.messageText}>
            We'll let you know when your order is on its way.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.replace('/tabs/orders')} // <--- YAHAN ROUTE FIX KYA HAI
          activeOpacity={0.85}
        >
          <Text style={styles.primaryButtonText}>Track My Order</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.replace('/tabs')}
          activeOpacity={0.7}
        >
          <Text style={styles.secondaryButtonText}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  content: {
    width: '100%',
    maxWidth: 500,
    alignItems: 'center',
  },
  successCircle: {
    width: 90,
    height: 90,
    borderRadius: Radius.round,
    backgroundColor: Colors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xxl,
    ...Shadow.L2,
  },
  checkmark: {
    fontSize: 52,
    fontWeight: '800',
    color: Colors.success,
  },
  title: {
    ...Typography.h1,
  },
  subtitle: {
    ...Typography.meta,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: Spacing.sm,
    maxWidth: 300,
  },
  orderCard: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginTop: Spacing.xxl,
    ...Shadow.L1,
  },
  orderLabel: {
    ...Typography.meta,
    fontSize: 12,
    textAlign: 'center',
  },
  orderId: {
    ...Typography.price,
    fontSize: 22,
    textAlign: 'center',
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoIcon: {
    fontSize: 38,
    marginRight: Spacing.md,
  },
  restaurantName: {
    ...Typography.h3,
  },
  deliveryText: {
    ...Typography.meta,
    fontSize: 12,
    marginTop: 4,
  },
  deliveryTime: {
    ...Typography.h3,
    color: Colors.primary,
    marginTop: 2,
    fontSize: 13,
  },
  messageBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  messageIcon: {
    fontSize: 24,
    marginRight: Spacing.sm,
  },
  messageText: {
    ...Typography.meta,
    color: Colors.primaryDark,
    flex: 1,
    lineHeight: 18,
  },
  primaryButton: {
    width: '100%',
    height: Layout.buttonHeight,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xxl,
    ...Shadow.L3,
  },
  primaryButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryButton: {
    width: '100%',
    height: Layout.buttonHeight,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  secondaryButtonText: {
    ...Typography.h3,
    color: Colors.primary,
  },
});