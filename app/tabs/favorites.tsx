import { Colors, Radius, Shadow, Spacing, Typography } from '@/constants/theme';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFavorites } from '../../src/context/FavoritesContext';

export default function FavoritesScreen() {
  const { favorites, toggleFavorite } = useFavorites();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      
      {/* Yahan ScreenHeader ki jagah simple Text laga diya hai */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Favorites</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {favorites.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}><Text style={styles.emptyEmoji}>❤️</Text></View>
            <Text style={styles.emptyTitle}>No Favorites Yet</Text>
            <Text style={styles.emptyText}>Tap the heart on a restaurant to save it here.</Text>
            <TouchableOpacity style={styles.browseButton} onPress={() => router.replace('/tabs')} activeOpacity={0.85}>
              <Text style={styles.browseButtonText}>Browse Restaurants</Text>
            </TouchableOpacity>
          </View>
        ) : (
          favorites.map((restaurant) => (
            <View key={restaurant.id} style={styles.restaurantCard}>
              <TouchableOpacity
                style={styles.restaurantMain}
                onPress={() => router.push({ pathname: '/restaurant', params: { id: restaurant.id } })}
                activeOpacity={0.85}
              >
                <View style={styles.restaurantImage}><Text style={styles.restaurantEmoji}>{restaurant.emoji}</Text></View>
                <View style={styles.restaurantInfo}>
                  <Text style={styles.restaurantName}>{restaurant.name}</Text>
                  <Text style={styles.restaurantType}>{restaurant.type}</Text>
                  <View style={styles.restaurantDetails}>
                    <Text style={styles.rating}>⭐ {restaurant.rating}</Text>
                    <Text style={styles.delivery}>• {restaurant.deliveryTime}</Text>
                  </View>
                </View>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.favoriteButton} onPress={() => toggleFavorite(restaurant)} activeOpacity={0.7}>
                <Text style={styles.favoriteIcon}>❤️</Text>
              </TouchableOpacity>
            </View>
          ))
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
  emptyCard: { alignItems: 'center', marginTop: Spacing.huge },
  emptyIconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.xl },
  emptyEmoji: { fontSize: 45 },
  emptyTitle: { ...Typography.h2 },
  emptyText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.sm, marginBottom: Spacing.xxl },
  browseButton: { backgroundColor: Colors.primary, borderRadius: Radius.lg, paddingHorizontal: Spacing.xxl, paddingVertical: Spacing.lg, ...Shadow.L3 },
  browseButtonText: { color: Colors.white, fontSize: 15, fontWeight: '800' },
  restaurantCard: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.md, flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md, ...Shadow.L1 },
  restaurantMain: { flex: 1, flexDirection: 'row' },
  restaurantImage: { width: 82, height: 82, borderRadius: Radius.lg, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  restaurantEmoji: { fontSize: 40 },
  restaurantInfo: { flex: 1, paddingLeft: Spacing.md, justifyContent: 'center' },
  restaurantName: { ...Typography.h3, fontSize: 16 },
  restaurantType: { ...Typography.meta, fontSize: 12, marginTop: 4 },
  restaurantDetails: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  rating: { fontSize: 12, fontWeight: '700', color: Colors.text },
  delivery: { fontSize: 11, color: Colors.textSecondary, marginLeft: 5 },
  favoriteButton: { width: 42, height: 42, borderRadius: Radius.round, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginLeft: Spacing.sm },
  favoriteIcon: { fontSize: 20 },
});