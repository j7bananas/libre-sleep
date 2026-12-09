import { Tabs } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '@/theme';
import { Icon, type IconName } from '@/icons';
import { useTour, type TourTarget } from '@/tour';

const ITEMS: { name: string; label: string; icon: IconName; tour?: TourTarget }[] = [
  { name: 'index', label: 'Noche', icon: 'moon' },
  { name: 'sleep', label: 'Sueño', icon: 'bed' },
  { name: 'alarms', label: 'Alarmas', icon: 'bell', tour: 'tab-alarms' },
  { name: 'sounds', label: 'Sonidos', icon: 'wave', tour: 'tab-sounds' },
  { name: 'data', label: 'Datos', icon: 'chart', tour: 'tab-data' },
];

type TabRoute = { key: string; name: string; params?: object };
type TabBarProps = {
  state: { index: number; routes: TabRoute[] };
  emitter: {
    emit: (event: { type: 'tabPress'; target: string; canPreventDefault: true }) => { defaultPrevented?: boolean };
  };
  navigateToTab: (routeKey: string) => void;
};

function NocturneTabBar({ state, emitter, navigateToTab }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const tour = useTour();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {ITEMS.map((item) => {
        const index = state.routes.findIndex((r) => r.name === item.name);
        const route = state.routes[index];
        if (!route) return null;
        const focused = state.index === index;
        return (
          <View
            key={item.name}
            style={{ flex: 1 }}
            collapsable={false}
            ref={(node) => {
              if (item.tour) tour.register(item.tour, node);
            }}
          >
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={item.label}
              onPress={() => {
                const event = emitter.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!focused && !event.defaultPrevented) {
                  navigateToTab(route.key);
                }
              }}
              style={[styles.item, focused && styles.itemOn]}
            >
              <Icon name={item.icon} size={21} color={focused ? C.champagne : C.faint} strokeWidth={1.7} />
              <Text
                maxFontSizeMultiplier={1.2}
                numberOfLines={1}
                style={[styles.label, focused && { color: C.champagne }]}
              >
                {item.label}
              </Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <NocturneTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: C.ink },
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Noche' }} />
      <Tabs.Screen name="sleep" options={{ title: 'Sueño' }} />
      <Tabs.Screen name="alarms" options={{ title: 'Alarmas' }} />
      <Tabs.Screen name="sounds" options={{ title: 'Sonidos' }} />
      <Tabs.Screen name="data" options={{ title: 'Datos' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: C.ink2,
    borderTopWidth: 1,
    borderTopColor: C.line,
    paddingTop: 8,
    paddingHorizontal: 6,
    gap: 2,
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 6,
    borderRadius: 14,
  },
  itemOn: { backgroundColor: 'rgba(232,213,171,0.09)' },
  label: { fontFamily: F.sansSemi, fontSize: 10.5, color: C.faint, letterSpacing: 0.1 },
});
