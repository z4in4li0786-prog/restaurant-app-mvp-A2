import ScreenHeader from '@/components/ui/ScreenHeader';
import { Colors, Layout, Radius, Shadow, Spacing, Typography } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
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
import useApi from '../src/hooks/useApi';

type AddressData = {
  houseAddress: string;
  area: string;
  city: string;
  phone: string;
};

type OrderAddressData = {
  deliveryAddress?: {
    houseAddress?: string;
    area?: string;
    city?: string;
  };
  phone?: string;
};

export default function AddressScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { request } = useApi();
  const userId = user?.id;

  const [houseAddress, setHouseAddress] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('Rawalpindi');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [hasSaved, setHasSaved] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentAddress, setCurrentAddress] = useState<AddressData | null>(null);

  const loadAddress = useCallback(async () => {
    if (!userId) {
      setHouseAddress('');
      setArea('');
      setCity('Rawalpindi');
      setPhone('');
      setCurrentAddress(null);
      setHasSaved(false);
      setIsEditing(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setMessage('');
    try {
      const storageKey = `deliveryAddress_${userId}`;
      const savedAddress = await AsyncStorage.getItem(storageKey);
      let address: AddressData | null = null;

      if (savedAddress) {
        const parsedAddress = JSON.parse(savedAddress) as Partial<AddressData>;
        address = {
          houseAddress: parsedAddress.houseAddress || '',
          area: parsedAddress.area || '',
          city: parsedAddress.city || 'Rawalpindi',
          phone: parsedAddress.phone || '',
        };
      } else {
        const orders = (await request(
          'GET',
          `/orders/user/${userId}`
        )) as OrderAddressData[];
        const latestOrder = orders[0];
        const orderAddress = latestOrder?.deliveryAddress;

        if (orderAddress && (
          orderAddress.houseAddress || orderAddress.area || orderAddress.city
        )) {
          address = {
            houseAddress: orderAddress.houseAddress || '',
            area: orderAddress.area || '',
            city: orderAddress.city || 'Rawalpindi',
            phone: latestOrder.phone || '',
          };
          setHouseAddress(address.houseAddress);
          setArea(address.area);
          setCity(address.city);
          setPhone(address.phone);
          await AsyncStorage.setItem(storageKey, JSON.stringify(address));
        } else {
          setHouseAddress('');
          setArea('');
          setCity('Rawalpindi');
          setPhone(latestOrder?.phone || '');
        }
      }

      if (address) {
        setHouseAddress(address.houseAddress);
        setArea(address.area);
        setCity(address.city);
        setPhone(address.phone);
        setCurrentAddress(address);
        setHasSaved(true);
        setIsEditing(false);
      } else {
        setCurrentAddress(null);
        setHasSaved(false);
        setIsEditing(true);
      }
    } catch (error) {
      console.log('Could not load address:', error);
      setCurrentAddress(null);
      setHasSaved(false);
      setIsEditing(true);
      setMessage('Could not load your saved address. Please enter it below.');
    } finally {
      setLoading(false);
    }
  }, [userId, request]);

  useEffect(() => {
    loadAddress();
  }, [loadAddress]);

  const handleSave = async () => {
    setMessage('');

    if (!user?.id) {
      setMessage('Please log in to save your delivery address.');
      return;
    }

    const addressData: AddressData = {
      houseAddress: houseAddress.trim(),
      area: area.trim(),
      city: city.trim(),
      phone: phone.trim(),
    };

    if (!addressData.houseAddress) { setMessage('Please enter your house or street address.'); return; }
    if (!addressData.area) { setMessage('Please enter your area or locality.'); return; }
    if (!addressData.city) { setMessage('Please enter your city.'); return; }
    if (!addressData.phone) { setMessage('Please enter your phone number.'); return; }
    if (!/^\d{10,13}$/.test(addressData.phone.replace(/[\s-]/g, ''))) {
      setMessage('Please enter a valid phone number (10–13 digits).');
      return;
    }

    try {
      setSaving(true);
      await AsyncStorage.setItem(`deliveryAddress_${user.id}`, JSON.stringify(addressData));
      setCurrentAddress(addressData);
      setHasSaved(true);
      setIsEditing(false);
      setMessage('✓ Address saved successfully!');
    } catch (error) {
      console.log('Save address error:', error);
      setMessage('Could not save the address. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader title="Delivery Address" onBack={() => router.replace('/tabs/profile')} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Saved address view mode */}
        {!loading && hasSaved && !isEditing ? (
          <View style={styles.savedCard}>
            <View style={styles.locationContainer}>
              <View style={styles.locationCircle}>
                <Text style={styles.locationIcon}>📍</Text>
              </View>
              <Text style={styles.locationTitle}>Your Saved Address</Text>
            </View>

            <Text style={styles.savedLabel}>House / Street</Text>
            <Text style={styles.savedValue}>{houseAddress}</Text>

            <Text style={styles.savedLabel}>Area</Text>
            <Text style={styles.savedValue}>{area}</Text>

            <Text style={styles.savedLabel}>City</Text>
            <Text style={styles.savedValue}>{city}</Text>

            <Text style={styles.savedLabel}>Phone</Text>
            <Text style={styles.savedValue}>{phone}</Text>

            {message !== '' && (
              <View style={[styles.messageBox, styles.successBox]}>
                <Text style={[styles.messageText, styles.successText]}>{message}</Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.editButton}
              onPress={() => { setMessage(''); setIsEditing(true); }}
              activeOpacity={0.85}
            >
              <Text style={styles.editButtonText}>✏️ Edit Address</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {loading ? (
              <View style={styles.loaderWrap}>
                <ActivityIndicator size="large" color={Colors.primary} />
              </View>
            ) : (
              <>
                <View style={styles.locationContainer}>
                  <View style={styles.locationCircle}>
                    <Text style={styles.locationIcon}>📍</Text>
                  </View>
                  <Text style={styles.locationTitle}>Where should we deliver?</Text>
                  <Text style={styles.locationSubtitle}>Enter your delivery details below.</Text>
                </View>

                <Text style={styles.label}>House / Street Address</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. House 123, Street 5"
                  placeholderTextColor={Colors.textLight}
                  value={houseAddress}
                  onChangeText={setHouseAddress}
                />

                <Text style={styles.label}>Area / Locality</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Satellite Town"
                  placeholderTextColor={Colors.textLight}
                  value={area}
                  onChangeText={setArea}
                />

                <Text style={styles.label}>City</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Rawalpindi"
                  placeholderTextColor={Colors.textLight}
                  value={city}
                  onChangeText={setCity}
                />

                <Text style={styles.label}>Phone Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your phone number"
                  placeholderTextColor={Colors.textLight}
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                />

                {message !== '' && (
                  <View
                    style={[
                      styles.messageBox,
                      message.includes('✓') ? styles.successBox : styles.errorBox,
                    ]}
                  >
                    <Text
                      style={[
                        styles.messageText,
                        message.includes('✓') ? styles.successText : styles.errorText,
                      ]}
                    >
                      {message}
                    </Text>
                  </View>
                )}

                <TouchableOpacity
                  style={[styles.saveButton, saving && { opacity: 0.6 }]}
                  onPress={handleSave}
                  activeOpacity={0.85}
                  disabled={saving}
                >
                  <Text style={styles.saveButtonText}>
                    {saving ? 'Saving...' : hasSaved ? 'Update Address' : 'Save Address'}
                  </Text>
                </TouchableOpacity>

                {hasSaved && (
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => {
                      if (currentAddress) {
                        setHouseAddress(currentAddress.houseAddress);
                        setArea(currentAddress.area);
                        setCity(currentAddress.city);
                        setPhone(currentAddress.phone);
                      }
                      setMessage('');
                      setIsEditing(false);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl, paddingBottom: Spacing.huge },
  loaderWrap: { paddingVertical: Spacing.huge, alignItems: 'center' },
  locationContainer: { alignItems: 'center', marginBottom: Spacing.xxl, marginTop: Spacing.md },
  locationCircle: {
    width: 80,
    height: 80,
    borderRadius: Radius.round,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.L2,
  },
  locationIcon: { fontSize: 38 },
  locationTitle: { ...Typography.h2, marginTop: Spacing.md },
  locationSubtitle: { ...Typography.meta, marginTop: 4 },
  label: { ...Typography.h3, fontSize: 14, marginBottom: Spacing.sm, marginTop: Spacing.xs },
  input: {
    height: Layout.inputHeight,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.lg,
    ...Typography.body,
    backgroundColor: Colors.surfaceAlt,
    marginBottom: Spacing.lg,
  },
  messageBox: { borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.lg },
  successBox: { backgroundColor: Colors.successLight },
  errorBox: { backgroundColor: Colors.errorLight },
  messageText: { ...Typography.body, fontWeight: '700', textAlign: 'center' },
  successText: { color: Colors.success },
  errorText: { color: Colors.error },
  saveButton: {
    height: Layout.buttonHeight,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
    ...Shadow.L3,
  },
  saveButtonText: { color: Colors.white, fontSize: 16, fontWeight: '800' },
  cancelButton: {
    height: Layout.buttonHeight,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  cancelButtonText: { color: Colors.textSecondary, fontSize: 15, fontWeight: '700' },

  savedCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    ...Shadow.L2,
  },
  savedLabel: {
    ...Typography.meta,
    textTransform: 'uppercase',
    fontWeight: '700',
    marginTop: Spacing.md,
  },
  savedValue: {
    ...Typography.body,
    fontWeight: '700',
    marginTop: 2,
  },
  editButton: {
    height: Layout.buttonHeight,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  editButtonText: { color: Colors.primary, fontSize: 16, fontWeight: '800' },
});