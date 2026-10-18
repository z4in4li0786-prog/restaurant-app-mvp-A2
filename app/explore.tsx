import { useRouter } from 'expo-router';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

// Seed.js ke mutabiq 4 restaurants
const restaurants = [
  {
    id: 'spice-garden',
    name: 'Spice Garden',
    cuisine: 'Pakistani • BBQ • Karahi',
    rating: 4.5,
    deliveryTime: '25-35 min',
    itemCount: 5,
    emoji: '🍛',
    color: '#2e7d32',
  },
  {
    id: 'pizza-palace',
    name: 'Pizza Palace',
    cuisine: 'Italian • Pizza • Sides',
    rating: 4.3,
    deliveryTime: '30-40 min',
    itemCount: 3,
    emoji: '🍕',
    color: '#d32f2f',
  },
  {
    id: 'burger-house',
    name: 'Burger House',
    cuisine: 'Fast Food • Burgers • Fries',
    rating: 4.6,
    deliveryTime: '20-30 min',
    itemCount: 4,
    emoji: '🍔',
    color: '#f57c00',
  },
  {
    id: 'royal-chinese',
    name: 'Royal Chinese',
    cuisine: 'Chinese • Noodles • Rice',
    rating: 4.4,
    deliveryTime: '35-45 min',
    itemCount: 3,
    emoji: '🍜',
    color: '#c2185b',
  },
];

export default function ExploreScreen() {
  const router = useRouter();

  const renderItem = ({
    item,
  }: {
    item: (typeof restaurants)[0];
  }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        router.push({
          pathname: '/restaurant',
          params: { id: item.id },
        })
      }
      activeOpacity={0.8}
    >
      <View style={[styles.imagePlaceholder, { backgroundColor: item.color }]}>
        <Text style={styles.imageEmoji}>{item.emoji}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.cuisine} numberOfLines={1}>
          {item.cuisine}
        </Text>

        <View style={styles.row}>
          <Text style={styles.rating}>⭐ {item.rating}</Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.delivery}>{item.deliveryTime}</Text>
        </View>

        <Text style={styles.itemCount}>
          {item.itemCount} items available
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Explore Restaurants</Text>
        <Text style={styles.subtitle}>
          Discover delicious food from top restaurants
        </Text>
      </View>

      <FlatList
        data={restaurants}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 30 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  subtitle: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  imagePlaceholder: {
    width: 100,
    height: 110,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageEmoji: {
    fontSize: 48,
  },
  info: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
  },
  cuisine: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  rating: {
    fontSize: 13,
    color: '#f57c00',
    fontWeight: '600',
  },
  dot: {
    fontSize: 13,
    color: '#999',
    marginHorizontal: 6,
  },
  delivery: {
    fontSize: 12,
    color: '#888',
  },
  itemCount: {
    fontSize: 11,
    color: '#2e7d32',
    fontWeight: '600',
    marginTop: 6,
  },
});