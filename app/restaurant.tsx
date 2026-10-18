import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useCart } from '../src/context/CartContext';
import useApi from '../src/hooks/useApi';

type MenuItem = {
  _id: string;
  name: string;
  description: string;
  price: number;
  emoji: string;
  category: string;
  restaurantId: string;
  available: boolean;
};

// Restaurant info (seed.js ke mutabiq)
const RESTAURANTS_INFO: Record<string, { name: string; emoji: string; cuisine: string }> = {
  'spice-garden': { name: 'Spice Garden', emoji: '🍛', cuisine: 'Pakistani • BBQ • Karahi' },
  'pizza-palace': { name: 'Pizza Palace', emoji: '🍕', cuisine: 'Italian • Pizza • Sides' },
  'burger-house': { name: 'Burger House', emoji: '🍔', cuisine: 'Fast Food • Burgers • Fries' },
  'royal-chinese': { name: 'Royal Chinese', emoji: '🍜', cuisine: 'Chinese • Noodles • Rice' },
};

export default function RestaurantScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { request, loading } = useApi();
  const { addToCart } = useCart();

  const [items, setItems] = useState<MenuItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const restaurantInfo = RESTAURANTS_INFO[id as string] || {
    name: 'Restaurant',
    emoji: '🍽️',
    cuisine: 'Various',
  };

  const fetchMenu = useCallback(async () => {
    try {
      // Backend se saare menu items fetch karein
      const data = await request('GET', '/menu');

      // Filter karein sirf is restaurant ke items
      const filtered = data.filter(
        (item: MenuItem) => item.restaurantId === id
      );

      setItems(filtered);
      setError(null);
    } catch (err) {
      setError('Menu load nahi ho saka');
    }
  }, [request, id]);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  const handleAddToCart = (item: MenuItem) => {
    addToCart({
      _id: item._id,
      name: item.name,
      price: item.price,
      emoji: item.emoji,
    });
    Alert.alert('Added!', `${item.name} cart mein add ho gaya ✅`);
  };

  const renderItem = ({ item }: { item: MenuItem }) => (
    <View style={styles.card}>
      <Text style={styles.itemEmoji}>{item.emoji || '🍽️'}</Text>
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.desc} numberOfLines={1}>
          {item.description}
        </Text>
        <Text style={styles.category}>{item.category}</Text>
        <Text style={styles.price}>Rs {item.price}</Text>
      </View>
      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => handleAddToCart(item)}
      >
        <Text style={styles.addBtnText}>+ Add</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <Text style={styles.headerEmoji}>{restaurantInfo.emoji}</Text>
          <View>
            <Text style={styles.headerTitle}>{restaurantInfo.name}</Text>
            <Text style={styles.headerSubtitle}>{restaurantInfo.cuisine}</Text>
          </View>
        </View>
      </View>

      {/* Menu Items */}
      {loading ? (
        <ActivityIndicator
          size="large"
          color="#2e7d32"
          style={{ marginTop: 40 }}
        />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : items.length === 0 ? (
        <Text style={styles.emptyText}>
          No items available for this restaurant
        </Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#f8f8f8',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  backIcon: {
    fontSize: 28,
    color: '#2e7d32',
    lineHeight: 30,
  },
  headerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerEmoji: {
    fontSize: 36,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  card: {
    flexDirection: 'row',
    padding: 12,
    marginBottom: 10,
    backgroundColor: '#fafafa',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#eee',
    alignItems: 'center',
  },
  itemEmoji: { fontSize: 32, marginRight: 12 },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: 'bold', color: '#222' },
  desc: { fontSize: 13, color: '#666', marginTop: 2 },
  category: {
    fontSize: 12,
    color: '#2e7d32',
    marginTop: 4,
    fontWeight: '600',
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginTop: 4,
  },
  addBtn: {
    backgroundColor: '#2e7d32',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addBtnText: { color: '#fff', fontWeight: 'bold' },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    color: '#999',
    fontSize: 15,
  },
});