import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from './theme';
import { BrandMark, useToast } from './ui';
import { useStore } from './store';

export function NameModal() {
  const { nameOpen } = useStore();
  if (!nameOpen) return null;
  return <NameModalBody />;
}

function NameModalBody() {
  const { nameEdit, closeName, setProfile, state } = useStore();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const [value, setValue] = useState(state.profile.name);
  const input = useRef<any>(null);
  const scale = useState(() => new Animated.Value(0.96))[0];
  const opacity = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    opacity.setValue(0);
    scale.setValue(0.96);
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 18, bounciness: 4 }),
    ]).start();
    const t = setTimeout(() => input.current?.focus(), 240);
    return () => clearTimeout(t);
  }, [opacity, scale]);

  const commit = () => {
    const name = value.trim().slice(0, 28);
    if (!name && !nameEdit) {
      input.current?.focus();
      toast.show('Escribe un nombre o pulsa «Ahora no»');
      return;
    }
    setProfile({ name, onboarded: true });
    closeName();
    toast.show(name ? `Un gusto, ${name}` : 'Puedes poner tu nombre cuando quieras en Ajustes');
  };

  const skip = () => {
    if (!nameEdit) setProfile({ onboarded: true, name: '' });
    closeName();
  };

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={skip}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.root}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={skip} accessibilityLabel="Cerrar" />
        <Animated.View style={[styles.card, { opacity, transform: [{ scale }], marginBottom: insets.bottom + 24 }]}>
          <View style={styles.markRow}>
            <BrandMark size={40} />
            <Text style={styles.kicker}>{nameEdit ? 'TU PERFIL' : 'BIENVENIDO'}</Text>
          </View>
          <Text maxFontSizeMultiplier={1.15} style={styles.title}>
            ¿Cómo quieres que te llamemos?
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.body}>
            Solo se guarda en este dispositivo y aparece en tu saludo.
          </Text>
          <Text style={styles.label}>TU NOMBRE</Text>
          <TextInput
            ref={input}
            value={value}
            onChangeText={setValue}
            placeholder="Esteban"
            placeholderTextColor={C.faint}
            selectionColor={C.champagne}
            maxLength={28}
            returnKeyType="done"
            onSubmitEditing={commit}
            accessibilityLabel="Tu nombre"
            maxFontSizeMultiplier={1.4}
            style={styles.input}
          />
          <View style={styles.actions}>
            <Pressable onPress={commit} style={styles.primary} accessibilityRole="button">
              <Text style={styles.primaryText}>{nameEdit ? 'Guardar nombre' : 'Empezar'}</Text>
            </Pressable>
            <Pressable onPress={skip} style={styles.secondary} accessibilityRole="button">
              <Text style={styles.secondaryText}>{nameEdit ? 'Cancelar' : 'Ahora no'}</Text>
            </Pressable>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: 'rgba(3,5,10,0.82)', justifyContent: 'flex-end', paddingHorizontal: 16 },
  card: {
    borderRadius: 26,
    borderWidth: 1,
    borderColor: 'rgba(232,213,171,0.22)',
    backgroundColor: '#141d2e',
    padding: 22,
  },
  markRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  kicker: { fontFamily: F.sansBold, fontSize: 10, letterSpacing: 2, color: C.champagne },
  title: { fontFamily: F.serif, fontSize: 29, lineHeight: 34, color: C.text, letterSpacing: -0.4 },
  body: { marginTop: 8, fontFamily: F.sans, fontSize: 13, lineHeight: 19, color: C.muted },
  label: { marginTop: 18, marginBottom: 7, fontFamily: F.sansBold, fontSize: 10, letterSpacing: 1.6, color: C.muted },
  input: {
    minHeight: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.line2,
    backgroundColor: 'rgba(238,233,221,0.04)',
    paddingHorizontal: 14,
    color: C.text,
    fontFamily: F.sans,
    fontSize: 16,
  },
  actions: { flexDirection: 'row', gap: 10, marginTop: 18 },
  primary: {
    flex: 1,
    minHeight: 50,
    borderRadius: 999,
    backgroundColor: C.champagne,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  primaryText: { fontFamily: F.sansBold, fontSize: 14.5, color: C.ink },
  secondary: {
    minHeight: 50,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.line2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  secondaryText: { fontFamily: F.sansSemi, fontSize: 13.5, color: C.muted },
});
