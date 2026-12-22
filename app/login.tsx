import { Colors, Layout, Radius, Shadow, Spacing, Typography } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../src/context/AuthContext';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    const success = await login(email.trim().toLowerCase(), password);
    setSubmitting(false);

    if (success) {
      router.replace('/tabs');
    } else {
      setError('Login failed. Please check your credentials.');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        
        <TouchableOpacity style={styles.backButton} onPress={() => router.replace('/')} activeOpacity={0.7}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>🍽️</Text>
          </View>
          <Text style={styles.logoText}>RestaurantGo</Text>
          <Text style={styles.subtitle}>Welcome back!</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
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
            placeholder="Enter your password"
            placeholderTextColor={Colors.textLight}
            value={password}
            onChangeText={(text) => { setPassword(text); setError(''); }}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity style={styles.forgotButton} activeOpacity={0.7} onPress={() => Alert.alert('Forgot Password', 'Coming soon!')}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.loginButton, submitting && { opacity: 0.7 }]} onPress={handleLogin} activeOpacity={0.85} disabled={submitting}>
            {submitting ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.loginButtonText}>Login</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.signupContainer}>
          <Text style={styles.signupText}>Don't have an account?</Text>
          {/* Yahan touch area aur navigation fix kiya hai */}
          <TouchableOpacity 
            onPress={() => router.navigate('/signup')} 
            activeOpacity={0.7}
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
          >
            <Text style={styles.signupLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.hintBox}>
          <Text style={styles.hintText}>🔑 Demo: demo@example.com / 123456</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { flexGrow: 1, padding: Spacing.xxl },
  backButton: { width: 44, height: 44, borderRadius: Radius.round, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.xl, ...Shadow.L1 },
  backText: { fontSize: 34, color: Colors.text, lineHeight: 38 },
  logoContainer: { alignItems: 'center', marginTop: 10, marginBottom: Spacing.xxl },
  logoCircle: { width: 80, height: 80, borderRadius: Radius.round, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md, ...Shadow.L2 },
  logoEmoji: { fontSize: 40 },
  logoText: { ...Typography.h1 },
  subtitle: { ...Typography.meta, marginTop: Spacing.sm },
  form: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.xl, ...Shadow.L1 },
  label: { ...Typography.h3, fontSize: 14, marginBottom: Spacing.sm },
  input: { height: Layout.inputHeight, borderRadius: Radius.lg, paddingHorizontal: Spacing.lg, ...Typography.body, backgroundColor: Colors.surfaceAlt, marginBottom: Spacing.lg },
  errorText: { ...Typography.meta, color: Colors.error, marginTop: -4, marginBottom: Spacing.md },
  forgotButton: { alignSelf: 'flex-end', marginBottom: Spacing.xl },
  forgotText: { ...Typography.body, color: Colors.primary, fontWeight: '700' },
  loginButton: { height: Layout.buttonHeight, borderRadius: Radius.lg, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', ...Shadow.L3 },
  loginButtonText: { color: Colors.white, fontSize: 16, fontWeight: '800' },
  signupContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing.xxl, alignItems: 'center' },
  signupText: { ...Typography.body, color: Colors.textSecondary },
  signupLink: { ...Typography.body, color: Colors.primary, fontWeight: '800', marginLeft: 5, paddingVertical: 5 },
  hintBox: { marginTop: Spacing.xl, padding: Spacing.md, backgroundColor: Colors.warningLight, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.warning },
  hintText: { ...Typography.meta, textAlign: 'center', color: Colors.warning, fontWeight: '600' },
});