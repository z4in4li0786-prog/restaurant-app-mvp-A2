import { Colors, Layout, Radius, Shadow, Spacing, Typography } from '@/constants/theme';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCart } from '../../src/context/CartContext';
import useApi from '../../src/hooks/useApi';

type MenuItem = {
  _id: string; name: string; description: string; price: number; emoji: string; category: string; restaurantId: string; available: boolean;
};

const CATEGORIES = ['All', 'Rice', 'Mains', 'BBQ', 'Pizza', 'Burgers', 'Noodles', 'Sides'];

export default function MenuScreen() {
  const { request, loading } = useApi();
  const { addToCart, getTotalItems } = useCart();
  const insets = useSafeAreaInsets();

  const [items, setItems] = useState<MenuItem[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [error, setError] = useState<string | null>(null);

  const cartCount = getTotalItems();

  const fetchMenu = useCallback(async () => {
    try {
      let url = '/menu';
      const params: string[] = [];
      if (selectedCategory !== 'All') params.push(`category=${selectedCategory}`);
      if (search.trim()) params.push(`search=${search.trim()}`);
      if (params.length > 0) url += `?${params.join('&')}`;

      const data = await request('GET', url);
      setItems(data);
      setError(null);
    } catch (err) {
      setError('Menu load nahi ho saka. Server check karein.');
    }
  }, [request, selectedCategory, search]);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  const handleAddToCart = (item: MenuItem) => {
    addToCart({ _id: item._id, name: item.name, price: item.price, emoji: item.emoji });
  };

  const renderItem = ({ item }: { item: MenuItem }) => (
    <View style={styles.card}>
      <View style={styles.emojiTile}><Text style={styles.emoji}>{item.emoji || '🍽️'}</Text></View>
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
      <View style={styles.topBar}>
        <Text style={styles.title}>Our Menu</Text>
        {cartCount > 0 && (
          <View style={styles.cartBadge}><Text style={styles.cartBadgeText}>{cartCount} in cart</Text></View>
        )}
      </View>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput style={styles.searchInput} placeholder="Search (e.g. biryani)" value={search} onChangeText={setSearch} placeholderTextColor={Colors.textLight} />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity key={cat} style={[styles.categoryBtn, selectedCategory === cat && styles.categoryBtnActive]} onPress={() => setSelectedCategory(cat)}>
            <Text style={[styles.categoryText, selectedCategory === cat && styles.categoryTextActive]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: Spacing.huge }}
          ListEmptyComponent={<Text style={styles.emptyText}>No items found</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xl },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.lg, marginBottom: Spacing.xl },
  title: { ...Typography.h1 },
  cartBadge: { backgroundColor: Colors.primaryLight, borderRadius: Radius.round, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs },
  cartBadgeText: { ...Typography.micro, color: Colors.primaryDark, letterSpacing: 0, textTransform: 'none' },
  searchContainer: { height: Layout.inputHeight, backgroundColor: Colors.surface, borderRadius: Radius.lg, flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg, ...Shadow.L1 },
  searchIcon: { fontSize: 18, marginRight: Spacing.sm },
  searchInput: { flex: 1, fontSize: 15, color: Colors.text, fontWeight: '500' },
  categoryRow: { paddingBottom: Spacing.xl, gap: Spacing.sm },
  categoryBtn: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: Radius.round, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, height: 38, justifyContent: 'center' },
  categoryBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary, ...Shadow.L2 },
  categoryText: { ...Typography.meta, fontSize: 13, fontWeight: '600' },
  categoryTextActive: { color: Colors.white },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.md, marginBottom: Spacing.md, ...Shadow.L1 },
  emojiTile: { width: 68, height: 68, borderRadius: Radius.lg, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 32 },
  info: { flex: 1, marginLeft: Spacing.md, marginRight: Spacing.sm, justifyContent: 'center' },
  name: { ...Typography.h3, fontSize: 15, marginBottom: 2 },
  desc: { ...Typography.meta, fontSize: 12, lineHeight: 16, marginBottom: 6 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  category: { ...Typography.micro, color: Colors.primary, fontSize: 10 },
  price: { ...Typography.price, fontSize: 15 },
  addBtn: { width: 36, height: 36, borderRadius: Radius.round, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', ...Shadow.L3 },
  addBtnText: { color: Colors.white, fontSize: 22, fontWeight: '600', lineHeight: 24, marginTop: -2 },
  errorText: { ...Typography.body, color: Colors.error, textAlign: 'center', marginTop: 40 },
  emptyText: { ...Typography.meta, textAlign: 'center', marginTop: 40 },
});