import ScreenHeader from '@/components/ui/ScreenHeader';
import { Colors, Layout, Radius, Shadow, Spacing, Typography } from '@/constants/theme';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCart } from '../src/context/CartContext';
import useApi from '../src/hooks/useApi';

type MenuItem = {
  _id: string; name: string; description: string; price: number; emoji: string; category: string; restaurantId: string; available: boolean;
};

const RESTAURANTS_INFO: Record<string, { name: string; emoji: string; cuisine: string }> = {
  'spice-garden': { name: 'Spice Garden', emoji: '🍛', cuisine: 'Pakistani • BBQ • Karahi' },
  'pizza-palace': { name: 'Pizza Palace', emoji: '🍕', cuisine: 'Italian • Pizza • Sides' },
  'burger-house': { name: 'Burger House', emoji: '🍔', cuisine: 'Fast Food • Burgers • Fries' },
  'royal-chinese': { name: 'Royal Chinese', emoji: '🍜', cuisine: 'Chinese • Noodles • Rice' },
};

export default function RestaurantScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { request, loading } = useApi();
  const { addToCart, getTotalItems } = useCart();

  const [items, setItems] = useState<MenuItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const restaurantInfo = RESTAURANTS_INFO[id as string] || { name: 'Restaurant', emoji: '🍽️', cuisine: 'Various' };
  const cartCount = getTotalItems();

  const fetchMenu = useCallback(async () => {
    try {
      const data = await request('GET', '/menu');
      const filtered = data.filter((item: MenuItem) => item.restaurantId === id);
      setItems(filtered);
      setError(null);
    } catch (err) {
      setError('Menu load nahi ho saka');
    }
  }, [request, id]);

  useEffect(() => { fetchMenu(); }, [fetchMenu]);

  const handleAddToCart = (item: MenuItem) => {
    addToCart({ _id: item._id, name: item.name, price: item.price, emoji: item.emoji });
  };

  const renderItem = ({ item }: { item: MenuItem }) => (
    <View style={styles.card}>
      <View style={styles.emojiTile}><Text style={styles.itemEmoji}>{item.emoji || '🍽️'}</Text></View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
        <View style={styles.bottomRow}>
          <Text style={styles.category}>{item.category}</Text>
          <Text style={styles.price}>Rs {item.price}</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.addBtn} onPress={() => handleAddToCart(item)} activeOpacity={0.8}>
        <Text style={styles.addBtnText}>+</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader title={restaurantInfo.name} onBack={() => router.back()} />

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: Spacing.xl, paddingBottom: 120 }}
          ListHeaderComponent={
            <View style={styles.heroCard}>
              <View style={styles.heroImage}><Text style={styles.heroEmoji}>{restaurantInfo.emoji}</Text></View>
              <Text style={styles.restaurantName}>{restaurantInfo.name}</Text>
              <Text style={styles.restaurantType}>{restaurantInfo.cuisine}</Text>
              <View style={styles.infoRow}>
                <View style={styles.infoItem}><Text style={styles.infoIcon}>⭐</Text><Text style={styles.infoValue}>4.8</Text></View>
                <View style={styles.infoItem}><Text style={styles.infoIcon}>🕐</Text><Text style={styles.infoValue}>25-35 min</Text></View>
                <View style={styles.infoItem}><Text style={styles.infoIcon}>🛵</Text><Text style={styles.infoValue}>Rs 99</Text></View>
              </View>
              <Text style={styles.menuTitle}>Menu</Text>
            </View>
          }
          ListEmptyComponent={<Text style={styles.emptyText}>No items available.</Text>}
        />
      )}

      {cartCount > 0 && (
        <View style={[styles.bottomContainer, { paddingBottom: Math.max(insets.bottom, Spacing.lg) }]}>
          <TouchableOpacity style={styles.viewCartButton} onPress={() => router.push('/tabs/cart')} activeOpacity={0.85}>
            <Text style={styles.cartButtonText}>View Cart</Text>
            <View style={styles.cartCount}><Text style={styles.cartCountText}>{cartCount}</Text></View>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  heroCard: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.xl, alignItems: 'center', marginBottom: Spacing.xxl, ...Shadow.L2 },
  heroImage: { width: 100, height: 100, borderRadius: Radius.xxl, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.lg },
  heroEmoji: { fontSize: 55 },
  restaurantName: { ...Typography.h1 },
  restaurantType: { ...Typography.meta, marginTop: 4 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: Spacing.xl, paddingTop: Spacing.lg, borderTopWidth: 1, borderTopColor: Colors.divider },
  infoItem: { flex: 1, alignItems: 'center' },
  infoIcon: { fontSize: 16, marginBottom: 4 },
  infoValue: { ...Typography.meta, fontSize: 12, fontWeight: '600' },
  menuTitle: { ...Typography.h2, alignSelf: 'flex-start', marginTop: Spacing.xxl, marginBottom: Spacing.md },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.md, marginBottom: Spacing.md, ...Shadow.L1 },
  emojiTile: { width: 68, height: 68, borderRadius: Radius.lg, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  itemEmoji: { fontSize: 32 },
  info: { flex: 1, marginLeft: Spacing.md, marginRight: Spacing.sm },
  name: { ...Typography.h3, fontSize: 15 },
  desc: { ...Typography.meta, fontSize: 12, marginTop: 4 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  category: { ...Typography.micro, color: Colors.primary, fontSize: 10 },
  price: { ...Typography.price, fontSize: 15 },
  addBtn: { width: 36, height: 36, borderRadius: Radius.round, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', ...Shadow.L3 },
  addBtnText: { color: Colors.white, fontSize: 22, fontWeight: '600', lineHeight: 24, marginTop: -2 },
  bottomContainer: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: Colors.surface, padding: Spacing.lg, borderTopWidth: 1, borderTopColor: Colors.divider, ...Shadow.topBar },
  viewCartButton: { height: Layout.buttonHeight, borderRadius: Radius.lg, backgroundColor: Colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', ...Shadow.L3 },
  cartButtonText: { color: Colors.white, fontSize: 16, fontWeight: '800' },
  cartCount: { minWidth: 26, height: 26, borderRadius: 13, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', marginLeft: Spacing.sm, paddingHorizontal: 6 },
  cartCountText: { color: Colors.primary, fontSize: 13, fontWeight: '800' },
  errorText: { ...Typography.body, color: Colors.error, textAlign: 'center', marginTop: 40 },
  emptyText: { ...Typography.meta, textAlign: 'center', marginTop: 40 },
});