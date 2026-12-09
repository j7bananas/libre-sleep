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
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { C, F, R } from './theme';
import { Icon, type IconName } from './icons';
import { useStore } from './store';

/* ---------------- surfaces ---------------- */

export function Screen({ children, bottom = 120 }: { children: ReactNode; bottom?: number }) {
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.safe}
        contentContainerStyle={[styles.content, { paddingBottom: bottom + insets.bottom }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Card({
  children,
  style,
  refProp,
}: {
  children: ReactNode;
  style?: object;
  refProp?: React.Ref<any>;
}) {
  return (
    <View ref={refProp} collapsable={false} style={[styles.card, style]}>
      {children}
    </View>
  );
}

export function Row({
  children,
  style,
  refProp,
}: {
  children: ReactNode;
  style?: object;
  refProp?: React.Ref<any>;
}) {
  return (
    <View ref={refProp} collapsable={false} style={[styles.row, style]}>
      {children}
    </View>
  );
}

export function Eyebrow({ children, style }: { children: ReactNode; style?: object }) {
  return (
    <Text maxFontSizeMultiplier={1.3} style={[styles.eyebrow, style]}>
      {children}
    </Text>
  );
}

export function BrandMark({ size = 42 }: { size?: number }) {
  return (
    <View
      style={[
        styles.brand,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <Icon name="moon" size={size * 0.54} color={C.champagne} strokeWidth={1.5} />
    </View>
  );
}

/* ---------------- buttons ---------------- */

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export function Btn({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  style,
  small,
  refProp,
}: {
  title: string;
  onPress?: () => void;
  variant?: BtnVariant;
  icon?: IconName;
  disabled?: boolean;
  style?: object;
  small?: boolean;
  refProp?: React.Ref<any>;
}) {
  const scale = useState(() => new Animated.Value(1))[0];
  const bg =
    variant === 'primary'
      ? C.champagne
      : variant === 'secondary'
        ? C.panel3
        : variant === 'danger'
          ? 'rgba(240,164,158,0.14)'
          : 'transparent';
  const fg =
    variant === 'primary' ? C.ink : variant === 'danger' ? C.poor : variant === 'ghost' ? C.muted : C.text;
  const border = variant === 'primary' ? C.champagne : variant === 'danger' ? 'rgba(240,164,158,0.4)' : C.line2;

  const press = (to: number) =>
    Animated.spring(scale, {
      toValue: to,
      useNativeDriver: true,
      speed: 40,
      bounciness: 0,
    }).start();

  return (
    <Animated.View ref={refProp} style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => press(0.97)}
        onPressOut={() => press(1)}
        style={[
          styles.btn,
          small && styles.btnSmall,
          { backgroundColor: bg, borderColor: border, opacity: disabled ? 0.45 : 1 },
        ]}
      >
        {icon ? <Icon name={icon} size={small ? 17 : 19} color={fg} strokeWidth={1.8} /> : null}
        <Text
          maxFontSizeMultiplier={1.3}
          numberOfLines={1}
          style={[styles.btnText, { color: fg }, small && { fontSize: 13.5 }]}
        >
          {title}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export function IconBtn({
  icon,
  onPress,
  label,
  size = 44,
  refProp,
  tone = C.text,
}: {
  icon: IconName;
  onPress?: () => void;
  label: string;
  size?: number;
  refProp?: React.Ref<any>;
  tone?: string;
}) {
  return (
    <View ref={refProp} collapsable={false}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        hitSlop={8}
        style={({ pressed }) => [
          styles.iconBtn,
          { width: size, height: size, borderRadius: size / 2, borderColor: C.line2, opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <Icon name={icon} size={size * 0.42} color={tone} />
      </Pressable>
    </View>
  );
}

/* ---------------- controls ---------------- */

export function Chip({
  title,
  selected,
  onPress,
  icon,
}: {
  title: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: Boolean(selected) }}
      accessibilityLabel={title}
      style={[styles.chip, selected && styles.chipOn]}
    >
      {icon ? <Icon name={icon} size={14} color={selected ? C.champagne : C.muted} /> : null}
      <Text
        maxFontSizeMultiplier={1.3}
        numberOfLines={1}
        style={[styles.chipText, selected && { color: C.champagne }]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export function DayChip({
  letter,
  selected,
  onPress,
  label,
}: {
  letter: string;
  selected?: boolean;
  onPress?: () => void;
  label: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: Boolean(selected) }}
      style={[styles.day, selected && styles.dayOn]}
    >
      <Text
        maxFontSizeMultiplier={1.2}
        style={[styles.dayText, selected && { color: C.champagne }]}
      >
        {letter}
      </Text>
    </Pressable>
  );
}

export function Seg<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.seg}>
      {options.map((option) => {
        const on = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={option.label}
            style={[styles.segItem, on && styles.segItemOn]}
          >
            <Text
              maxFontSizeMultiplier={1.2}
              numberOfLines={1}
              style={[styles.segText, on && { color: C.text }]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Toggle({
  value,
  onChange,
  label,
}: {
  value: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  const anim = useState(() => new Animated.Value(value ? 1 : 0))[0];
  useEffect(() => {
    Animated.timing(anim, {
      toValue: value ? 1 : 0,
      duration: 180,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [anim, value]);
  const translate = anim.interpolate({ inputRange: [0, 1], outputRange: [2, 22] });
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      hitSlop={8}
    >
      <View style={[styles.toggle, value && { backgroundColor: C.champagne, borderColor: C.champagne }]}>
        <Animated.View
          style={[
            styles.knob,
            { transform: [{ translateX: translate }] },
            value && { backgroundColor: C.ink },
          ]}
        />
      </View>
    </Pressable>
  );
}

export function Field({
  label,
  hint,
  style,
  inputStyle,
  ...props
}: TextInputProps & { label?: string; hint?: string; inputStyle?: object }) {
  return (
    <View style={style}>
      {label ? <Eyebrow style={{ marginBottom: 7 }}>{label}</Eyebrow> : null}
      <TextInput
        placeholderTextColor={C.faint}
        selectionColor={C.champagne}
        maxFontSizeMultiplier={1.4}
        {...props}
        style={[styles.input, inputStyle]}
      />
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

/* ---------------- sheet ---------------- */

export function Sheet({
  visible,
  onClose,
  title,
  kicker,
  children,
  footer,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  kicker?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const translate = useState(() => new Animated.Value(40))[0];
  const opacity = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (!visible) return;
    translate.setValue(40);
    opacity.setValue(0);
    Animated.parallel([
      Animated.timing(translate, {
        toValue: 0,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, translate, visible]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.modalRoot}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, { opacity }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Cerrar" />
        </Animated.View>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.sheetWrap}
        >
          <Animated.View
            style={[
              styles.sheet,
              { maxHeight: height * 0.92, paddingBottom: insets.bottom + 14, transform: [{ translateY: translate }] },
            ]}
          >
            <View style={styles.grabber} />
            <View style={styles.sheetHead}>
              <View style={{ flex: 1, minWidth: 0 }}>
                {kicker ? <Eyebrow style={{ marginBottom: 4 }}>{kicker}</Eyebrow> : null}
                <Text maxFontSizeMultiplier={1.2} numberOfLines={2} style={styles.sheetTitle}>
                  {title}
                </Text>
              </View>
              <IconBtn icon="close" label="Cerrar" onPress={onClose} size={38} tone={C.muted} />
            </View>
            <ScrollView
              style={{ flexGrow: 0 }}
              contentContainerStyle={{ paddingBottom: 8 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
            {footer ? <View style={styles.sheetFooter}>{footer}</View> : null}
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

/* ---------------- toast ---------------- */

type ToastAction = { label: string; onPress: () => void };
type ToastApi = { show: (message: string, action?: ToastAction) => void };

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<{ message: string; action?: ToastAction } | null>(null);
  const opacity = useState(() => new Animated.Value(0))[0];
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = useCallback(() => {
    Animated.timing(opacity, { toValue: 0, duration: 160, useNativeDriver: true }).start(() => setToast(null));
    if (timer.current) clearTimeout(timer.current);
  }, [opacity]);

  const show = useCallback(
    (message: string, action?: ToastAction) => {
      if (timer.current) clearTimeout(timer.current);
      setToast({ message, action });
      opacity.setValue(0);
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }).start();
      timer.current = setTimeout(hide, 3800);
    },
    [hide, opacity],
  );

  const api = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={api}>
      <View style={{ flex: 1 }}>
        {children}
        {toast ? (
          <Animated.View
            style={[styles.toast, { opacity, bottom: insets.bottom + 96 }]}
            accessibilityLiveRegion="polite"
          >
            <Text maxFontSizeMultiplier={1.3} style={styles.toastText}>
              {toast.message}
            </Text>
            {toast.action ? (
              <Pressable
                onPress={() => {
                  toast.action?.onPress();
                  hide();
                }}
                accessibilityRole="button"
              >
                <Text style={styles.toastAction}>{toast.action.label}</Text>
              </Pressable>
            ) : null}
          </Animated.View>
        ) : null}
      </View>
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
};

/* ---------------- data viz ---------------- */

export function Ring({
  value,
  size = 92,
  stroke = 7,
  color = C.champagne,
  label,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  label?: string;
}) {
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke="rgba(238,233,221,0.08)" strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={circ * (1 - clamped / 100)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text maxFontSizeMultiplier={1.1} style={{ fontFamily: F.serif, fontSize: size * 0.3, color: C.text }}>
        {label ?? Math.round(clamped)}
      </Text>
    </View>
  );
}

export function useReducedMotion() {
  return useStore().state.settings.reduceMotion;
}

export const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.ink },
  content: { paddingHorizontal: 18, paddingTop: 10 },
  row: { flexDirection: 'row', alignItems: 'center' },
  card: {
    backgroundColor: C.panel,
    borderRadius: R.lg,
    borderWidth: 1,
    borderColor: C.line,
    padding: 18,
    marginBottom: 14,
  },
  eyebrow: {
    fontFamily: F.sansSemi,
    fontSize: 10.5,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: C.muted,
  },
  brand: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(232,213,171,0.28)',
    backgroundColor: 'rgba(232,213,171,0.06)',
  },
  btn: {
    minHeight: 50,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnSmall: { minHeight: 42, paddingHorizontal: 14 },
  btnText: { fontFamily: F.sansBold, fontSize: 14.5, letterSpacing: 0.1 },
  iconBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    backgroundColor: 'rgba(238,233,221,0.03)',
  },
  chip: {
    minHeight: 40,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.line2,
    backgroundColor: 'rgba(238,233,221,0.03)',
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  chipOn: { backgroundColor: C.champagneSoft, borderColor: 'rgba(232,213,171,0.5)' },
  chipText: { fontFamily: F.sansSemi, fontSize: 12.5, color: C.muted },
  day: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.line2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayOn: { backgroundColor: C.champagneSoft, borderColor: 'rgba(232,213,171,0.5)' },
  dayText: { fontFamily: F.sansBold, fontSize: 13.5, color: C.muted },
  seg: {
    flexDirection: 'row',
    backgroundColor: 'rgba(238,233,221,0.04)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.line,
    padding: 3,
    gap: 3,
  },
  segItem: { flex: 1, minHeight: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  segItemOn: { backgroundColor: C.panel3, borderWidth: 1, borderColor: C.line2 },
  segText: { fontFamily: F.sansSemi, fontSize: 12.5, color: C.muted },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.line2,
    backgroundColor: 'rgba(238,233,221,0.06)',
    justifyContent: 'center',
  },
  knob: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.muted,
  },
  input: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.line2,
    backgroundColor: 'rgba(238,233,221,0.035)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: C.text,
    fontFamily: F.sans,
    fontSize: 15,
  },
  hint: { marginTop: 6, fontFamily: F.sans, fontSize: 11.5, color: C.faint, lineHeight: 16 },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  scrim: { backgroundColor: 'rgba(3,5,10,0.78)' },
  sheetWrap: { justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: C.panel2,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: C.line2,
    paddingHorizontal: 18,
    paddingTop: 10,
  },
  grabber: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.line2,
    marginBottom: 14,
  },
  sheetHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 14 },
  sheetTitle: { fontFamily: F.serif, fontSize: 28, color: C.text, letterSpacing: -0.4 },
  sheetFooter: { paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line, marginTop: 4 },
  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.line2,
    backgroundColor: 'rgba(21,30,48,0.98)',
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  toastText: { flex: 1, fontFamily: F.sansMedium, fontSize: 13, color: C.text, lineHeight: 18 },
  toastAction: { fontFamily: F.sansBold, fontSize: 12.5, color: C.champagne, letterSpacing: 0.2 },
});
