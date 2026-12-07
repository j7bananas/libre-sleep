import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Screen } from '@/Screen';
import { Button, Card, Chip, SectionTitle, SwitchRow, useTheme } from '@/components';

export default function AlarmsScreen() {
  const [label, setLabel] = useState('Trabajo');
  const colors = useTheme();

  return (
    <Screen title="Alarmas" subtitle="Alarma inteligente local con fallback garantizado.">
      <Card>
        <View style={styles.row}>
          <View style={styles.flex}>
            <SectionTitle title="Alarmas activas" />
          </View>
          <Button title="＋ Nueva" variant="primary" />
        </View>

        <View style={styles.list}>
          <View style={[styles.listItem, { backgroundColor: colors.surface2 }]}>
            <View style={styles.flex}>
              <Text style={[styles.itemTitle, { color: colors.text }]}>07:30</Text>
              <Text style={[styles.small, { color: colors.muted }]}>Lun–Vie · Smart 30 · L · NFC</Text>
            </View>
            <SwitchRow title="Activar alarma 07:30" initialValue />
          </View>
          <View style={[styles.listItem, { backgroundColor: colors.surface2 }]}>
            <View style={styles.flex}>
              <Text style={[styles.itemTitle, { color: colors.text }]}>09:00</Text>
              <Text style={[styles.small, { color: colors.muted }]}>Sáb–Dom · Gradual · Ruido marrón</Text>
            </View>
            <SwitchRow title="Activar alarma 09:00" />
          </View>
        </View>
      </Card>

      <Card>
        <SectionTitle title="Editar alarma" />
        <View style={styles.twoCols}>
          <View style={styles.flex}>
            <Text style={[styles.label, { color: colors.text }]}>Hora</Text>
            <TextInput
              defaultValue="07:30"
              accessibilityLabel="Hora"
              style={[styles.input, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.line }]}
            />
          </View>
          <View style={styles.flex}>
            <Text style={[styles.label, { color: colors.text }]}>Etiqueta</Text>
            <TextInput
              value={label}
              onChangeText={setLabel}
              accessibilityLabel="Etiqueta"
              style={[styles.input, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.line }]}
            />
          </View>
        </View>

        <Text style={[styles.label, { color: colors.text }]}>Días</Text>
        <View style={styles.chipRow}>
          <Chip title="L" selected />
          <Chip title="M" selected />
          <Chip title="X" selected />
          <Chip title="J" selected />
          <Chip title="V" selected />
          <Chip title="S" />
          <Chip title="D" />
        </View>

        <Text style={[styles.label, { color: colors.text }]}>Ventana smart alarm</Text>
        <View style={styles.chipRow}>
          <Chip title="0 min" />
          <Chip title="30 min" selected />
          <Chip title="45 min" />
          <Chip title="60 min" />
        </View>

        <SwitchRow title="Despertar en sueño ligero" initialValue />
        <SwitchRow title="Volumen gradual" initialValue />
        <SwitchRow title="Sunrise en pantalla" initialValue />
        <SwitchRow title="Vibración" initialValue />
        <SwitchRow title="Fallback a la hora exacta" initialValue />

        <Text style={[styles.label, { color: colors.text }]}>Snooze</Text>
        <View style={styles.chipRow}>
          <Chip title="5 min" />
          <Chip title="9 min" selected />
          <Chip title="10 min" />
          <Chip title="Desactivado" />
        </View>

        <Text style={[styles.label, { color: colors.text }]}>Desafío para apagar</Text>
        <View style={styles.chipRow}>
          <Chip title="Ninguno" selected />
          <Chip title="Math" />
          <Chip title="Typing" />
          <Chip title="Shake" />
          <Chip title="Squat" />
          <Chip title="NFC tag" />
          <Chip title="QR" />
        </View>

        <Button title="Guardar alarma" />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  flex: { flex: 1 },
  list: { gap: 10, marginTop: 12 },
  listItem: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, padding: 12 },
  itemTitle: { fontSize: 18, fontWeight: '900' },
  small: { fontSize: 13, lineHeight: 18 },
  twoCols: { flexDirection: 'row', gap: 12 },
  label: { fontWeight: '700', fontSize: 14, marginBottom: 6, marginTop: 8 },
  input: { minHeight: 46, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11, fontSize: 16 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
});
