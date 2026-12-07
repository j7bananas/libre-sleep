import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { palette } from '@/theme';

export function useTheme() {
  const scheme = useColorScheme();
  return scheme === 'dark' ? palette.dark : palette.light;
}

interface CardProps {
  children: ReactNode;
  style?: object;
}

export function Card({ children, style }: CardProps) {
  const colors = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }, style]}>
      {children}
    </View>
  );
}

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  accessibilityLabel?: string;
}

export function Button({ title, onPress, variant = 'primary', accessibilityLabel }: ButtonProps) {
  const colors = useTheme();
  const background =
    variant === 'primary'
      ? colors.primary
      : variant === 'danger'
        ? colors.danger
        : variant === 'secondary'
          ? colors.surface2
          : 'transparent';
  const color = variant === 'primary' ? colors.primaryText : variant === 'danger' ? '#fff' : colors.text;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: background,
          borderColor: colors.line,
          opacity: pressed ? 0.86 : 1,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}
    >
      <Text style={[styles.buttonText, { color }]}>{title}</Text>
    </Pressable>
  );
}

interface MetricProps {
  label: string;
  value: string;
}

export function Metric({ label, value }: MetricProps) {
  const colors = useTheme();
  return (
    <View style={[styles.metric, { backgroundColor: colors.surface2 }]} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={[styles.metricLabel, { color: colors.muted }]}>{label}</Text>
      <Text style={[styles.metricValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

interface ChipProps {
  title: string;
  selected?: boolean;
  onPress?: () => void;
}

export function Chip({ title, selected = false, onPress }: ChipProps) {
  const colors = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={title}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.primarySoft : colors.surface,
          borderColor: selected ? colors.primary : colors.line,
        },
      ]}
    >
      <Text style={[styles.chipText, { color: selected ? colors.primary : colors.text }]}>{title}</Text>
    </Pressable>
  );
}

interface SwitchRowProps {
  title: string;
  initialValue?: boolean;
}

export function SwitchRow({ title, initialValue = false }: SwitchRowProps) {
  const [value, setValue] = useState(initialValue);
  const colors = useTheme();
  return (
    <View style={styles.switchRow}>
      <Text style={[styles.switchText, { color: colors.text }]}>{title}</Text>
      <Switch
        value={value}
        onValueChange={setValue}
        accessibilityLabel={title}
        trackColor={{ false: colors.surface2, true: colors.primary }}
        thumbColor={value ? colors.primaryText : colors.surface}
      />
    </View>
  );
}

interface NoticeProps {
  children: ReactNode;
}

export function Notice({ children }: NoticeProps) {
  const colors = useTheme();
  return (
    <View style={[styles.notice, { backgroundColor: colors.surface2, borderLeftColor: colors.accent }]}>
      <Text style={[styles.noticeText, { color: colors.muted }]}>{children}</Text>
    </View>
  );
}

export function Badge({ title }: { title: string }) {
  const colors = useTheme();
  return (
    <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
      <Text style={[styles.badgeText, { color: colors.primary }]}>{title}</Text>
    </View>
  );
}

export function SectionTitle({ title }: { title: string }) {
  const colors = useTheme();
  return (
    <Text style={[styles.sectionTitle, { color: colors.text }]} accessibilityRole="header">
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  button: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 5,
  },
  buttonText: { fontWeight: '800', fontSize: 15 },
  metric: { flexGrow: 1, flexBasis: '45%', borderRadius: 14, padding: 12 },
  metricLabel: { fontSize: 12, marginBottom: 4 },
  metricValue: { fontSize: 16, fontWeight: '800' },
  chip: {
    minHeight: 44,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: 'center',
    marginRight: 8,
    marginBottom: 8,
  },
  chipText: { fontWeight: '700', fontSize: 13 },
  switchRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 10,
  },
  switchText: { flex: 1, fontWeight: '600', fontSize: 15 },
  notice: { borderRadius: 12, borderLeftWidth: 4, padding: 12 },
  noticeText: { fontSize: 13, lineHeight: 19 },
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6, alignSelf: 'flex-start' },
  badgeText: { fontWeight: '800', fontSize: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '800', marginBottom: 12 },
});
