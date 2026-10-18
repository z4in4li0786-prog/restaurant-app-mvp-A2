import { useRouter } from 'expo-router';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../src/context/AuthContext';
import { useCart } from '../../src/context/CartContext';

export default function HomeTab() {
  const { user, logout } = useAuth();
  const { getTotalItems, getTotalPrice } = useCart();
  const router = useRouter();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hi, {user?.name || 'Guest'} 👋</Text>
        <Text style={styles.subGreeting}>What would you like to eat today?</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{getTotalItems()}</Text>
          <Text style={styles.statLabel}>Items in Cart</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>Rs {getTotalPrice()}</Text>
          <Text style={styles.statLabel}>Cart Total</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Quick Actions</Text>

      <TouchableOpacity
        style={styles.actionBtn}
        onPress={() => router.navigate('/tabs/menu')}
      >
        <Text style={styles.actionText}>🍽️  Browse Menu</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.actionBtn}
        onPress={() => router.push('/orders')}
      >
        <Text style={styles.actionText}>📦  My Orders</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.actionBtn}
        onPress={() => router.push('/favorites')}
      >
        <Text style={styles.actionText}>❤️  My Favorites</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.actionBtn}
        onPress={() => router.push('/explore')}
      >
        <Text style={styles.actionText}>🔍  Explore Restaurants</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.actionBtn, styles.logoutBtn]}
        onPress={logout}
      >
        <Text style={[styles.actionText, styles.logoutText]}>🚪  Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  content: { padding: 20 },
  header: { marginBottom: 24 },
  greeting: { fontSize: 26, fontWeight: 'bold', color: '#2e7d32' },
  subGreeting: { fontSize: 15, color: '#666', marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  statNumber: { fontSize: 22, fontWeight: 'bold', color: '#2e7d32' },
  statLabel: { fontSize: 12, color: '#888', marginTop: 4 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  actionBtn: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  actionText: { fontSize: 16, color: '#333', fontWeight: '500' },
  logoutBtn: { backgroundColor: '#ffebee', marginTop: 10 },
  logoutText: { color: '#d32f2f' },
});