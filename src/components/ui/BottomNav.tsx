// components/ui/BottomNav.tsx
import { router } from 'expo-router';
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import {
    Colors,
    Layout,
    Radius,
    Shadow,
    Spacing,
} from '@/constants/theme';

type ActiveKey = 'home' | 'favorites' | 'orders' | 'profile';

type Props = {
  /** Which tab is currently active */
  active: ActiveKey;
  /** Cart item count — displays on the raised cart button */
  cartCount?: number;
};

/**
 * A1-style floating bottom navigation with a raised orange cart button.
 * Pure display — routing + styles only.
 */
export default function BottomNav({ active, cartCount = 0 }: Props) {
  const isActive = (key: ActiveKey) => active === key;

  return (
    <View style={styles.wrapper}>
      <View style={styles.bar}>
        {/* HOME */}
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.replace('/tabs')}
          activeOpacity={0.75}
        >
          <Text style={styles.navIcon}>🏠</Text>
          <Text
            style={[
              styles.navLabel,
              isActive('home') && styles.navLabelActive,
            ]}
          >
            Home
          </Text>
        </TouchableOpacity>

        {/* FAVORITES */}
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/favorites')}
          activeOpacity={0.75}
        >
          <Text style={styles.navIcon}>❤️</Text>
          <Text
            style={[
              styles.navLabel,
              isActive('favorites') && styles.navLabelActive,
            ]}
          >
            Favorites
          </Text>
        </TouchableOpacity>

        {/* RAISED CART */}
        <TouchableOpacity
          style={styles.cartButton}
          onPress={() => router.push('/tabs/cart')}
          activeOpacity={0.85}
        >
          <Text style={styles.cartIcon}>🛒</Text>
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>
                {cartCount > 99 ? '99+' : cartCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* ORDERS */}
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/orders')}
          activeOpacity={0.75}
        >
          <Text style={styles.navIcon}>📦</Text>
          <Text
            style={[
              styles.navLabel,
              isActive('orders') && styles.navLabelActive,
            ]}
          >
            Orders
          </Text>
        </TouchableOpacity>

        {/* PROFILE */}
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/tabs/profile')}
          activeOpacity={0.75}
        >
          <Text style={styles.navIcon}>👤</Text>
          <Text
            style={[
              styles.navLabel,
              isActive('profile') && styles.navLabelActive,
            ]}
          >
            Profile
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },

  bar: {
    height: Layout.bottomNavHeight,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: Spacing.sm,
    ...Shadow.topBar,
  },

  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  navIcon: {
    fontSize: 20,
    marginBottom: 2,
  },

  navLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textLight,
  },

  navLabelActive: {
    color: Colors.primary,
    fontWeight: '800',
  },

  cartButton: {
    width: 58,
    height: 58,
    borderRadius: Radius.round,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -26,
    ...Shadow.L3,
  },

  cartIcon: {
    fontSize: 26,
  },

  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },

  cartBadgeText: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: '800',
  },
});