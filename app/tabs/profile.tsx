import { useRouter } from 'expo-router';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../../src/context/AuthContext';

export default function ProfileTab() {
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.avatarBox}>
        <Text style={styles.avatarText}>
          {user?.name?.charAt(0).toUpperCase() || 'U'}
        </Text>
      </View>

      <Text style={styles.name}>{user?.name || 'Guest'}</Text>
      <Text style={styles.email}>{user?.email || 'Not logged in'}</Text>
      {user?.phone ? <Text style={styles.phone}>{user.phone}</Text> : null}

      <View style={styles.menuBox}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push('/edit-profile')}
        >
          <Text style={styles.menuText}>✏️  Edit Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push('/orders')}
        >
          <Text style={styles.menuText}>📦  My Orders</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push('/favorites')}
        >
          <Text style={styles.menuText}>❤️  Favorites</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push('/address')}
        >
          <Text style={styles.menuText}>📍  My Address</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  content: { padding: 20, alignItems: 'center' },
  avatarBox: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#2e7d32',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 12,
  },
  avatarText: { fontSize: 36, color: '#fff', fontWeight: 'bold' },
  name: { fontSize: 22, fontWeight: 'bold', color: '#222' },
  email: { fontSize: 14, color: '#666', marginTop: 4 },
  phone: { fontSize: 14, color: '#666', marginTop: 2 },
  menuBox: { width: '100%', marginTop: 32 },
  menuItem: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  menuText: { fontSize: 16, color: '#333' },
  logoutBtn: {
    marginTop: 20,
    backgroundColor: '#ffebee',
    padding: 16,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },
  logoutText: { color: '#d32f2f', fontWeight: 'bold', fontSize: 16 },
});