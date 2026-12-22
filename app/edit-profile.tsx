import ScreenHeader from '@/components/ui/ScreenHeader';
import { Colors, Layout, Radius, Shadow, Spacing, Typography } from '@/constants/theme';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../src/context/AuthContext';

export default function EditProfileScreen() {
  const { user, updateProfile } = useAuth();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSave = async () => {
    setMessage('');
    setError('');

    if (!name.trim() || !email.trim()) {
      setError('Name and email are required.');
      return;
    }

    const success = await updateProfile(name, email, phone);

    if (success) {
      setMessage('Profile updated successfully.');
      setTimeout(() => {
        router.replace('/tabs/profile');
      }, 800);
    } else {
      setError('Could not update your profile.');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader title="Edit Profile" onBack={() => router.replace('/tabs/profile')} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {name ? name.charAt(0).toUpperCase() : '👤'}
            </Text>
          </View>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter your name"
            placeholderTextColor={Colors.textLight}
          />

          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            placeholderTextColor={Colors.textLight}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="Enter your phone number"
            placeholderTextColor={Colors.textLight}
            keyboardType="phone-pad"
          />

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {message ? (
            <View style={styles.successBox}>
              <Text style={styles.successText}>{message}</Text>
            </View>
          ) : null}

          <TouchableOpacity style={styles.saveButton} onPress={handleSave} activeOpacity={0.85}>
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl, paddingBottom: Spacing.huge },
  avatarContainer: { alignItems: 'center', marginBottom: Spacing.xxl, marginTop: Spacing.sm },
  avatar: { width: 90, height: 90, borderRadius: Radius.round, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center', ...Shadow.L2 },
  avatarText: { fontSize: 34, fontWeight: '800', color: Colors.primary },
  formCard: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.xl, ...Shadow.L1 },
  label: { ...Typography.h3, fontSize: 14, marginBottom: Spacing.sm, marginTop: Spacing.sm },
  input: { height: Layout.inputHeight, borderRadius: Radius.lg, paddingHorizontal: Spacing.lg, ...Typography.body, backgroundColor: Colors.surfaceAlt, marginBottom: Spacing.lg },
  errorBox: { backgroundColor: Colors.errorLight, padding: Spacing.md, borderRadius: Radius.md, marginBottom: Spacing.md },
  errorText: { ...Typography.body, color: Colors.error, fontWeight: '600' },
  successBox: { backgroundColor: Colors.successLight, padding: Spacing.md, borderRadius: Radius.md, marginBottom: Spacing.md },
  successText: { ...Typography.body, color: Colors.success, fontWeight: '600' },
  saveButton: { height: Layout.buttonHeight, borderRadius: Radius.lg, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginTop: Spacing.sm, ...Shadow.L3 },
  saveButtonText: { color: Colors.white, fontSize: 16, fontWeight: '800' },
});