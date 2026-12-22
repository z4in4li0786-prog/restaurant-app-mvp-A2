import { Colors, Layout, Radius, Shadow, Spacing, Typography } from '@/constants/theme';
import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Props = {
  title: string;
  onBack?: () => void;
  rightElement?: React.ReactNode;
};

export default function ScreenHeader({ title, onBack, rightElement }: Props) {
  const handleBack = onBack ?? (() => router.back());

  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={handleBack}
        activeOpacity={0.75}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={styles.backIcon}>‹</Text>
      </TouchableOpacity>

      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>

      <View style={styles.rightSlot}>
        {rightElement ?? null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: Layout.headerHeight,
    backgroundColor: Colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    ...Shadow.topBar,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: Radius.round,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 32,
    lineHeight: 34,
    color: Colors.primary,
    fontWeight: '400',
    marginTop: -2,
  },
  title: {
    ...Typography.h2,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: Spacing.md,
  },
  rightSlot: {
    width: 42,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});