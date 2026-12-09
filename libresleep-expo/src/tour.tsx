import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { C, F } from './theme';
import { Icon } from './icons';
import { useStore } from './store';
import { useToast } from './ui';

export type TourTarget = 'hero' | 'sleep' | 'tab-alarms' | 'tab-sounds' | 'tab-data' | 'settings';

type Step = { key: TourTarget; title: string; body: string };

const STEPS: Step[] = [
  {
    key: 'hero',
    title: 'Todo empieza en Noche',
    body: 'Aquí ves tu próxima alarma, cómo dormiste anoche y tu racha. Se actualiza solo.',
  },
  {
    key: 'sleep',
    title: 'Registra tu noche',
    body: 'Pulsa «Dormir ahora» al acostarte. Al terminar verás el resumen y la noche se guarda en Datos.',
  },
  {
    key: 'tab-alarms',
    title: 'Alarmas de verdad',
    body: 'Crea alarmas semanales en formato 12 h. Sonarán con notificaciones del sistema, sin internet.',
  },
  {
    key: 'tab-sounds',
    title: 'Siete paisajes sonoros',
    body: 'Ruido marrón, lluvia, olas, viento… Suenan en el dispositivo y puedes ponerles temporizador.',
  },
  {
    key: 'tab-data',
    title: 'Tu historial, tus datos',
    body: 'Cada noche queda aquí. Filtra, añade notas, exporta y revisa tendencias. Nada sale del teléfono.',
  },
  {
    key: 'settings',
    title: 'Ajustes y privacidad',
    body: 'Cambia tu nombre, repite esta guía, carga datos de demostración o borra el historial cuando quieras.',
  },
];

type Rect = { x: number; y: number; w: number; h: number };

type TourApi = {
  register: (key: TourTarget, node: any) => void;
  start: () => void;
  active: boolean;
};

const TourContext = createContext<TourApi | null>(null);

export function TourProvider({ children }: { children: ReactNode }) {
  const { state, setProfile } = useStore();
  const toast = useToast();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const targets = useRef<Partial<Record<TourTarget, any>>>({});
  const [active, setActive] = useState(false);
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const fade = useState(() => new Animated.Value(0))[0];
  const lift = useState(() => new Animated.Value(12))[0];

  const register = useCallback((key: TourTarget, node: any) => {
    targets.current[key] = node;
  }, []);

  const measure = useCallback((key: TourTarget) => {
    const node = targets.current[key];
    if (!node) {
      setRect(null);
      return;
    }
    node.measureInWindow((x: number, y: number, w: number, h: number) => {
      if (w > 0 && h > 0) setRect({ x, y, w, h });
      else setRect(null);
    });
  }, []);

  const start = useCallback(() => {
    setStep(0);
    setRect(null);
    setActive(true);
  }, []);

  const finish = useCallback(
    (completed: boolean) => {
      setActive(false);
      setProfile({ tourSeen: true });
      toast.show(
        completed
          ? 'Guía completada · puedes repetirla desde Ajustes'
          : 'Guía cerrada · puedes verla otra vez en Ajustes',
      );
    },
    [setProfile, toast],
  );

  useEffect(() => {
    if (!active) return;
    const key = STEPS[step].key;
    const run = () => {
      measure(key);
      void Haptics.selectionAsync().catch(() => undefined);
      fade.setValue(0);
      lift.setValue(12);
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.timing(lift, { toValue: 0, duration: 260, useNativeDriver: true }),
      ]).start();
    };
    run();
    const retry = setTimeout(() => measure(key), 120);
    return () => clearTimeout(retry);
  }, [active, step, measure, fade, lift]);

  // Show the guide once, after onboarding has finished.
  const autoStarted = useRef(false);
  useEffect(() => {
    if (!state.profile.onboarded || state.profile.tourSeen || autoStarted.current) return;
    const t = setTimeout(() => {
      autoStarted.current = true;
      start();
    }, 900);
    return () => clearTimeout(t);
  }, [state.profile.onboarded, state.profile.tourSeen, start]);

  const api = useMemo<TourApi>(() => ({ register, start, active }), [register, start, active]);

  const current = STEPS[step];
  const pad = 6;
  const spot = rect
    ? {
        left: Math.max(8, rect.x - pad),
        top: Math.max(insets.top + 4, rect.y - pad),
        width: Math.min(width - 16, rect.w + pad * 2),
        height: rect.h + pad * 2,
      }
    : null;

  const cardWidth = Math.min(340, width - 32);
  const below = spot ? spot.top + spot.height < height * 0.52 : false;
  const cardTop = spot
    ? below
      ? spot.top + spot.height + 14
      : Math.max(insets.top + 74, spot.top - 12 - 196)
    : insets.top + 120;
  const cardLeft = Math.max(16, Math.min(width - cardWidth - 16, (width - cardWidth) / 2));

  return (
    <TourContext.Provider value={api}>
      <View style={{ flex: 1 }}>
        {children}
        <Modal visible={active} transparent animationType="none" statusBarTranslucent onRequestClose={() => finish(false)}>
          <View style={styles.root}>
            {spot ? (
              <>
                <View style={[styles.block, { left: 0, top: 0, width, height: spot.top }]} />
                <View style={[styles.block, { left: 0, top: spot.top + spot.height, width, height: height - spot.top - spot.height }]} />
                <View style={[styles.block, { left: 0, top: spot.top, width: spot.left, height: spot.height }]} />
                <View
                  style={[
                    styles.block,
                    { left: spot.left + spot.width, top: spot.top, width: width - spot.left - spot.width, height: spot.height },
                  ]}
                />
                <View pointerEvents="none" style={[styles.spot, spot]} />
              </>
            ) : (
              <View style={[StyleSheet.absoluteFill, styles.block]} />
            )}

            <Animated.View
              style={[
                styles.card,
                {
                  width: cardWidth,
                  left: cardLeft,
                  top: cardTop,
                  opacity: fade,
                  transform: [{ translateY: lift }],
                },
              ]}
            >
              <View style={styles.head}>
                <Text style={styles.kicker}>
                  GUÍA · {step + 1} DE {STEPS.length}
                </Text>
                <Pressable onPress={() => finish(false)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Cerrar guía">
                  <Icon name="close" size={18} color={C.faint} />
                </Pressable>
              </View>
              <Text maxFontSizeMultiplier={1.15} style={styles.title}>
                {current.title}
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.body}>
                {current.body}
              </Text>
              <View style={styles.footer}>
                <View style={styles.dots}>
                  {STEPS.map((s, i) => (
                    <View key={s.key} style={[styles.dot, i === step && styles.dotOn]} />
                  ))}
                </View>
                <View style={{ flex: 1 }} />
                <Pressable onPress={() => finish(false)} accessibilityRole="button" hitSlop={8}>
                  <Text style={styles.skip}>Saltar</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    if (step === STEPS.length - 1) finish(true);
                    else setStep((s) => s + 1);
                  }}
                  accessibilityRole="button"
                  style={styles.next}
                >
                  <Text style={styles.nextText}>{step === STEPS.length - 1 ? 'Listo' : 'Siguiente'}</Text>
                  <Icon name="chevron" size={14} color={C.ink} strokeWidth={2.2} />
                </Pressable>
              </View>
            </Animated.View>
          </View>
        </Modal>
      </View>
    </TourContext.Provider>
  );
}

export const useTour = () => {
  const context = useContext(TourContext);
  if (!context) throw new Error('useTour must be used inside TourProvider');
  return context;
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  block: { position: 'absolute', backgroundColor: 'rgba(3,5,10,0.86)' },
  spot: {
    position: 'absolute',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: C.champagne,
    backgroundColor: 'transparent',
  },
  card: {
    position: 'absolute',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(232,213,171,0.28)',
    backgroundColor: '#141d2e',
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 12,
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  kicker: { fontFamily: F.sansBold, fontSize: 10, letterSpacing: 1.6, color: C.champagne },
  title: { fontFamily: F.serif, fontSize: 24, lineHeight: 28, color: C.text, letterSpacing: -0.3 },
  body: { marginTop: 7, fontFamily: F.sans, fontSize: 13, lineHeight: 19, color: C.muted },
  footer: { flexDirection: 'row', alignItems: 'center', marginTop: 16, gap: 14 },
  dots: { flexDirection: 'row', gap: 5, alignItems: 'center' },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: C.line2 },
  dotOn: { width: 16, backgroundColor: C.champagne },
  skip: { fontFamily: F.sansSemi, fontSize: 12.5, color: C.faint },
  next: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.champagne,
    borderRadius: 999,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  nextText: { fontFamily: F.sansBold, fontSize: 12.5, color: C.ink },
});
