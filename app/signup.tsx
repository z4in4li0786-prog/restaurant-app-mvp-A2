import { Colors, Layout, Radius, Shadow, Spacing, Typography } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../src/context/AuthContext';

export default function SignupScreen() {
  const router = useRouter();
  const { signup } = useAuth();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false); // Success message ke liye
  const [submitting, setSubmitting] = useState(false);

  const handleSignup = async () => {
    setError('');

    // Validations
    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError('Please fill all the fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    
    // Backend API Call
    const isSuccess = await signup(name.trim(), email.trim().toLowerCase(), password);
    setSubmitting(false);

    if (isSuccess) {
      // Agar account ban gaya
      setSuccess(true);
      
      // 2.5 second baad success screen dikha kar login par bhej dein
      setTimeout(() => {
        router.replace('/login');
      }, 2500);
    } else {
      // Agar email pehle se mojood hai ya backend down hai
      setError('Account creation failed. Email might already exist.');
    }
  };

  // Agar Account successfully ban jaye toh yeh Success Screen show hogi
  if (success) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, justifyContent: 'center', alignItems: 'center' }]}>
        <View style={styles.successIconCircle}>
          <Text style={styles.successEmoji}>🎉</Text>
        </View>
        <Text style={styles.successTitle}>Account Created!</Text>
        <Text style={styles.successMessage}>
          Your data has been securely stored in the database.
        </Text>
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 20 }} />
        <Text style={styles.redirectText}>Redirecting to Login...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.replace('/login')}
          activeOpacity={0.7}
        >
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>

        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>✨</Text>
          </View>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join us and start ordering your favorite food!</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Zain Ali"
            placeholderTextColor={Colors.textLight}
            value={name}
            onChangeText={(text) => { setName(text); setError(''); }}
            autoCapitalize="words"
          />

          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. zain@gmail.com"
            placeholderTextColor={Colors.textLight}
            value={email}
            onChangeText={(text) => { setEmail(text); setError(''); }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Min 6 characters"
            placeholderTextColor={Colors.textLight}
            value={password}
            onChangeText={(text) => { setPassword(text); setError(''); }}
            secureTextEntry
            autoCapitalize="none"
          />

          <Text style={styles.label}>Confirm Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Re-enter password"
            placeholderTextColor={Colors.textLight}
            value={confirmPassword}
            onChangeText={(text) => { setConfirmPassword(text); setError(''); }}
            secureTextEntry
            autoCapitalize="none"
          />

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.signupButton, submitting && { opacity: 0.7 }]}
            onPress={handleSignup}
            activeOpacity={0.85}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <Text style={styles.signupButtonText}>Create Account</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>Already have an account?</Text>
          <TouchableOpacity onPress={() => router.replace('/login')} activeOpacity={0.7}>
            <Text style={styles.loginLink}>Login here</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { flexGrow: 1, padding: Spacing.xl },
  backButton: {
    width: 44, height: 44, borderRadius: Radius.round,
    backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.xl, ...Shadow.L1,
  },
  backIcon: { fontSize: 34, color: Colors.text, lineHeight: 38 },
  logoContainer: { alignItems: 'center', marginTop: 10, marginBottom: Spacing.xxl },
  logoCircle: {
    width: 80, height: 80, borderRadius: Radius.round,
    backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.md, ...Shadow.L2,
  },
  logoEmoji: { fontSize: 40 },
  title: { ...Typography.h1, marginBottom: 4 },
  subtitle: { ...Typography.meta, textAlign: 'center', paddingHorizontal: Spacing.xl },
  form: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.xl, ...Shadow.L1 },
  label: { ...Typography.h3, fontSize: 14, marginBottom: Spacing.sm, marginTop: Spacing.sm },
  input: {
    height: Layout.inputHeight, borderRadius: Radius.lg, paddingHorizontal: Spacing.lg,
    ...Typography.body, backgroundColor: Colors.surfaceAlt, marginBottom: Spacing.md,
  },
  errorBox: {
    backgroundColor: Colors.errorLight, padding: Spacing.md,
    borderRadius: Radius.md, marginTop: Spacing.sm, marginBottom: Spacing.md,
  },
  errorText: { ...Typography.body, color: Colors.error, fontWeight: '600' },
  signupButton: {
    height: Layout.buttonHeight, borderRadius: Radius.lg, backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center', marginTop: Spacing.sm, ...Shadow.L3,
  },
  signupButtonText: { color: Colors.white, fontSize: 16, fontWeight: '800' },
  loginContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing.xxl },
  loginText: { ...Typography.body, color: Colors.textSecondary },
  loginLink: { ...Typography.body, color: Colors.primary, fontWeight: '800', marginLeft: 5 },
  
  // Success Screen Styles
  successIconCircle: {
    width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.successLight,
    alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.xl,
  },
  successEmoji: { fontSize: 50 },
  successTitle: { ...Typography.h1, color: Colors.success, marginBottom: Spacing.sm },
  successMessage: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', paddingHorizontal: Spacing.xl },
  redirectText: { ...Typography.meta, marginTop: Spacing.md, fontWeight: '600' },
});