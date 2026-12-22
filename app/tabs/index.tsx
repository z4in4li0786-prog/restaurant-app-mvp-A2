import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Layout, Radius, Shadow, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '../../src/context/AuthContext';
import { useCart } from '../../src/context/CartContext';
import { useFavorites } from '../../src/context/FavoritesContext';

const RESTAURANTS = [
  { id: 'spice-garden', name: 'Spice Garden', type: 'Pakistani • Indian • BBQ', rating: '4.8', deliveryTime: '25–35 min', deliveryFee: 'Rs. 99', emoji: '🍛' },
  { id: 'pizza-palace', name: 'Pizza Palace', type: 'Pizza • Italian • Fast Food', rating: '4.6', deliveryTime: '30–40 min', deliveryFee: 'Rs. 79', emoji: '🍕' },
  { id: 'burger-house', name: 'Burger House', type: 'Burgers • Fast Food • Drinks', rating: '4.7', deliveryTime: '20–30 min', deliveryFee: 'Rs. 69', emoji: '🍔' },
  { id: 'royal-chinese', name: 'Royal Chinese', type: 'Chinese • Thai • Asian', rating: '4.5', deliveryTime: '25–35 min', deliveryFee: 'Rs. 89', emoji: '🥡' },
];

export default function HomeTab() {
  const { user } = useAuth();
  const { getTotalItems } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [search, setSearch] = useState('');
  const cartCount = getTotalItems();

  const filteredRestaurants = RESTAURANTS.filter(
    (r) => r.name.toLowerCase().includes(search.toLowerCase()) || r.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello{user?.name ? `, ${user.name.split(' ')[0]}` : ''}! 👋</Text>
            <Text style={styles.title}>What are you craving?</Text>
          </View>
          <TouchableOpacity style={styles.cartButton} onPress={() => router.push('/tabs/cart')} activeOpacity={0.8}>
            <Text style={styles.cartIcon}>🛒</Text>
            {cartCount > 0 && (
              <View style={styles.cartBadge}><Text style={styles.cartBadgeText}>{cartCount}</Text></View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput style={styles.searchInput} placeholder="Search restaurants or food" placeholderTextColor={Colors.textLight} value={search} onChangeText={setSearch} />
        </View>

        <View style={styles.banner}>
          <View style={styles.bannerTextContainer}>
            <Text style={styles.bannerTitle}>Delicious food,</Text>
            <Text style={styles.bannerTitle}>delivered to you 🍽️</Text>
            <Text style={styles.bannerSubtitle}>Order your favorite meals today</Text>
          </View>
          <Text style={styles.bannerEmoji}>🛵</Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popular Restaurants</Text>
          <TouchableOpacity onPress={() => router.push('/explore')} activeOpacity={0.7}><Text style={styles.seeAll}>See All</Text></TouchableOpacity>
        </View>

        {filteredRestaurants.map((restaurant) => (
          <TouchableOpacity
            key={restaurant.id}
            style={styles.restaurantCard}
            onPress={() => router.push({ pathname: '/restaurant', params: { id: restaurant.id } })}
            activeOpacity={0.85}
          >
            <View style={styles.restaurantImage}><Text style={styles.restaurantEmoji}>{restaurant.emoji}</Text></View>
            <View style={styles.restaurantInfo}>
              <Text style={styles.restaurantName}>{restaurant.name}</Text>
              <Text style={styles.restaurantType} numberOfLines={1}>{restaurant.type}</Text>
              <View style={styles.metaRow}>
                <Text style={styles.rating}>⭐ {restaurant.rating}</Text>
                <Text style={styles.dot}>•</Text>
                <Text style={styles.metaText}>{restaurant.deliveryTime}</Text>
                <Text style={styles.dot}>•</Text>
                <Text style={styles.metaText}>{restaurant.deliveryFee}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.favoriteButton} onPress={(e) => { e.stopPropagation(); toggleFavorite(restaurant); }}>
              <Text style={styles.favoriteIcon}>{isFavorite(restaurant.id) ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl, paddingBottom: Spacing.huge },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xxl },
  greeting: { ...Typography.meta, marginBottom: 4 },
  title: { ...Typography.h1 },
  cartButton: { width: 48, height: 48, borderRadius: Radius.round, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', ...Shadow.L1 },
  cartIcon: { fontSize: 22 },
  cartBadge: { position: 'absolute', top: -2, right: -2, minWidth: 20, height: 20, borderRadius: 10, backgroundColor: Colors.primary, borderWidth: 2, borderColor: Colors.surface, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  cartBadgeText: { color: Colors.white, fontSize: 10, fontWeight: '800' },
  searchContainer: { height: Layout.inputHeight, backgroundColor: Colors.surface, borderRadius: Radius.lg, flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, marginBottom: Spacing.xxl, ...Shadow.L1 },
  searchIcon: { fontSize: 18, marginRight: Spacing.sm },
  searchInput: { flex: 1, fontSize: 15, color: Colors.text, fontWeight: '500' },
  banner: { backgroundColor: Colors.primaryLight, borderRadius: Radius.xl, padding: Spacing.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.xxl },
  bannerTextContainer: { flex: 1 },
  bannerTitle: { ...Typography.h2, color: Colors.primaryDark },
  bannerSubtitle: { ...Typography.meta, color: Colors.primaryDark, opacity: 0.8, marginTop: 6 },
  bannerEmoji: { fontSize: 52, marginLeft: Spacing.md },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  sectionTitle: { ...Typography.h2 },
  seeAll: { ...Typography.h3, color: Colors.primary, fontSize: 14 },
  restaurantCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.md, marginBottom: Spacing.md, ...Shadow.L1 },
  restaurantImage: { width: 72, height: 72, borderRadius: Radius.lg, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  restaurantEmoji: { fontSize: 36 },
  restaurantInfo: { flex: 1, marginLeft: Spacing.md, marginRight: Spacing.sm },
  restaurantName: { ...Typography.h3, fontSize: 16 },
  restaurantType: { ...Typography.meta, fontSize: 12, marginTop: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  rating: { fontSize: 12, fontWeight: '700', color: Colors.text },
  dot: { fontSize: 12, color: Colors.textLight, marginHorizontal: 4 },
  metaText: { fontSize: 11, color: Colors.textSecondary },
  favoriteButton: { width: 38, height: 38, borderRadius: Radius.round, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  favoriteIcon: { fontSize: 18 },
});