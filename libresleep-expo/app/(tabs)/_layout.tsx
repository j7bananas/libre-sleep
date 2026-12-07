import { Tabs } from 'expo-router';
import { StyleSheet, Text, useColorScheme } from 'react-native';
import { palette } from '@/theme';

export default function TabLayout() {
  const scheme = useColorScheme();
  const colors = scheme === 'dark' ? palette.dark : palette.light;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.line,
          minHeight: 64,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '800' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarAccessibilityLabel: 'Inicio',
          tabBarIcon: ({ color }) => <Text style={[styles.icon, { color }]}>🏠</Text>,
        }}
      />
      <Tabs.Screen
        name="sleep"
        options={{
          title: 'Dormir',
          tabBarAccessibilityLabel: 'Dormir',
          tabBarIcon: ({ color }) => <Text style={[styles.icon, { color }]}>🌙</Text>,
        }}
      />
      <Tabs.Screen
        name="alarms"
        options={{
          title: 'Alarmas',
          tabBarAccessibilityLabel: 'Alarmas',
          tabBarIcon: ({ color }) => <Text style={[styles.icon, { color }]}>⏰</Text>,
        }}
      />
      <Tabs.Screen
        name="sounds"
        options={{
          title: 'Sonidos',
          tabBarAccessibilityLabel: 'Sonidos',
          tabBarIcon: ({ color }) => <Text style={[styles.icon, { color }]}>🎵</Text>,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'Historial',
          tabBarAccessibilityLabel: 'Historial',
          tabBarIcon: ({ color }) => <Text style={[styles.icon, { color }]}>📊</Text>,
        }}
      />
      <Tabs.Screen
        name="insights"
        options={{
          href: null,
          title: 'Insights',
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  icon: { fontSize: 18 },
});
