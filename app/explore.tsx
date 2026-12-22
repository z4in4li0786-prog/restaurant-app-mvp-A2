import ScreenHeader from '@/components/ui/ScreenHeader';
import { Colors, Radius, Shadow, Spacing, Typography } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const restaurants = [
  { id: 'spice-garden', name: 'Spice Garden', cuisine: 'Pakistani • BBQ • Karahi', rating: 4.5, deliveryTime: '25-35 min', itemCount: 5, emoji: '🍛' },
  { id: 'pizza-palace', name: 'Pizza Palace', cuisine: 'Italian • Pizza • Sides', rating: 4.3, deliveryTime: '30-40 min', itemCount: 3, emoji: '🍕' },
  { id: 'burger-house', name: 'Burger House', cuisine: 'Fast Food • Burgers • Fries', rating: 4.6, deliveryTime: '20-30 min', itemCount: 4, emoji: '🍔' },
  { id: 'royal-chinese', name: 'Royal Chinese', cuisine: 'Chinese • Noodles • Rice', rating: 4.4, deliveryTime: '35-45 min', itemCount: 3, emoji: '🍜' },
];

export default function ExploreScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const renderItem = ({ item }: { item: (typeof restaurants)[0] }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push({ pathname: '/restaurant', params: { id: item.id } })}
      activeOpacity={0.85}
    >
      <View style={styles.imagePlaceholder}><Text style={styles.imageEmoji}>{item.emoji}</Text></View>
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.cuisine} numberOfLines={1}>{item.cuisine}</Text>
        <View style={styles.row}>
          <Text style={styles.rating}>⭐ {item.rating}</Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.delivery}>{item.deliveryTime}</Text>
        </View>
        <Text style={styles.itemCount}>{item.itemCount} items available</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader title="Explore" onBack={() => router.back()} />
      <View style={styles.content}>
        <FlatList
          data={restaurants}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: Spacing.huge }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl },
  card: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: Radius.xl, marginBottom: Spacing.md, ...Shadow.L1 },
  imagePlaceholder: { width: 100, height: 110, backgroundColor: Colors.primaryLight, justifyContent: 'center', alignItems: 'center', borderTopLeftRadius: Radius.xl, borderBottomLeftRadius: Radius.xl },
  imageEmoji: { fontSize: 48 },
  info: { flex: 1, padding: Spacing.md, justifyContent: 'center' },
  name: { ...Typography.h3, fontSize: 16 },
  cuisine: { ...Typography.meta, fontSize: 12, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  rating: { fontSize: 12, color: Colors.primary, fontWeight: '700' },
  dot: { fontSize: 12, color: Colors.textLight, marginHorizontal: 6 },
  delivery: { ...Typography.meta, fontSize: 12 },
  itemCount: { ...Typography.micro, color: Colors.primary, marginTop: 6, textTransform: 'none' },
});