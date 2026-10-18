import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useCart } from '../../src/context/CartContext';
import useApi from '../../src/hooks/useApi';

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

const CATEGORIES = [
  'All',
  'Rice',
  'Mains',
  'BBQ',
  'Pizza',
  'Burgers',
  'Noodles',
  'Sides',
];

export default function MenuScreen() {
  const { request, loading } = useApi();
  const { addToCart } = useCart();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [error, setError] = useState<string | null>(null);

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
      <Text style={styles.emoji}>{item.emoji || '🍽️'}</Text>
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
      <Text style={styles.title}>Our Menu</Text>

      <TextInput
        style={styles.searchInput}
        placeholder="Search (e.g. biryani)"
        value={search}
        onChangeText={setSearch}
        placeholderTextColor="#999"
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[
              styles.categoryBtn,
              selectedCategory === cat && styles.categoryBtnActive,
            ]}
            onPress={() => setSelectedCategory(cat)}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === cat && styles.categoryTextActive,
              ]}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#2e7d32"
          style={{ marginTop: 40 }}
        />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No items found</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#2e7d32',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    fontSize: 16,
    color: '#222',
  },
  categoryScroll: { marginBottom: 12, maxHeight: 50 },
  categoryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
    height: 36,
    justifyContent: 'center',
  },
  categoryBtnActive: { backgroundColor: '#2e7d32' },
  categoryText: { color: '#333', fontWeight: '500' },
  categoryTextActive: { color: '#fff' },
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
  emoji: { fontSize: 32, marginRight: 12 },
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
  },
});