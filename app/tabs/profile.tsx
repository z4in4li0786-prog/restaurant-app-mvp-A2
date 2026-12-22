import { Colors, Layout, Radius, Shadow, Spacing, Typography } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';

export default function ProfileTab() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.headerTitle}>Profile</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase() || '👤'}</Text>
          </View>
          <Text style={styles.name}>{user?.name || 'Guest User'}</Text>
          <Text style={styles.email}>{user?.email || 'Not logged in'}</Text>
          {user?.phone ? <Text style={styles.phone}>{user.phone}</Text> : null}
        </View>

        <View style={styles.menuCard}>
          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/edit-profile')} activeOpacity={0.7}>
            <View style={styles.menuIconBox}><Text style={styles.menuIcon}>👤</Text></View>
            <View style={styles.menuInfo}>
              <Text style={styles.menuTitle}>Edit Profile</Text>
              <Text style={styles.menuSubtitle}>Update your personal information</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.divider} />

          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/address')} activeOpacity={0.7}>
            <View style={styles.menuIconBox}><Text style={styles.menuIcon}>📍</Text></View>
            <View style={styles.menuInfo}>
              <Text style={styles.menuTitle}>Delivery Address</Text>
              <Text style={styles.menuSubtitle}>Manage your delivery address</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.divider} />

          {/* YAHAN ROUTE UPDATE KIYA HAI: /tabs/orders */}
          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/tabs/orders')} activeOpacity={0.7}>
            <View style={styles.menuIconBox}><Text style={styles.menuIcon}>📦</Text></View>
            <View style={styles.menuInfo}>
              <Text style={styles.menuTitle}>My Orders</Text>
              <Text style={styles.menuSubtitle}>View your order history</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.divider} />

          {/* YAHAN ROUTE UPDATE KIYA HAI: /tabs/favorites */}
          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/tabs/favorites')} activeOpacity={0.7}>
            <View style={styles.menuIconBox}><Text style={styles.menuIcon}>❤️</Text></View>
            <View style={styles.menuInfo}>
              <Text style={styles.menuTitle}>Favorites</Text>
              <Text style={styles.menuSubtitle}>Your favorite restaurants</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.8}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl, paddingBottom: Spacing.huge },
  headerTitle: { ...Typography.h1, marginBottom: Spacing.xl },
  profileCard: { alignItems: 'center', marginBottom: Spacing.xxl },
  avatar: { width: 90, height: 90, borderRadius: Radius.round, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md, ...Shadow.L2 },
  avatarText: { fontSize: 34, fontWeight: '800', color: Colors.primary },
  name: { ...Typography.h2, marginBottom: 4 },
  email: { ...Typography.meta },
  phone: { ...Typography.meta, marginTop: 2 },
  menuCard: { backgroundColor: Colors.surface, borderRadius: Radius.xl, ...Shadow.L1, marginBottom: Spacing.xxl },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg },
  menuIconBox: { width: 40, height: 40, borderRadius: Radius.md, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md },
  menuIcon: { fontSize: 18 },
  menuInfo: { flex: 1 },
  menuTitle: { ...Typography.h3, fontSize: 15 },
  menuSubtitle: { ...Typography.meta, fontSize: 12, marginTop: 2 },
  arrow: { fontSize: 24, color: Colors.textLight, fontWeight: '400', marginLeft: Spacing.sm },
  divider: { height: 1, backgroundColor: Colors.divider, marginLeft: 68 },
  logoutButton: { backgroundColor: Colors.errorLight, borderRadius: Radius.lg, height: Layout.buttonHeight, alignItems: 'center', justifyContent: 'center' },
  logoutText: { ...Typography.body, color: Colors.error, fontWeight: '800', fontSize: 16 },
});