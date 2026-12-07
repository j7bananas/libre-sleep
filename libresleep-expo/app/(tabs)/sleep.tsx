import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Screen } from '@/Screen';
import { Badge, Button, Card, Chip, Metric, SectionTitle, SwitchRow, useTheme } from '@/components';

export default function SleepScreen() {
  const [note, setNote] = useState('');
  const colors = useTheme();

  return (
    <Screen title="Modo sueño" subtitle="Coloca el teléfono sobre la cama, sin funda metálica.">
      <Card>
        <View style={styles.row}>
          <View style={styles.flex}>
            <SectionTitle title="Estado en vivo · ejemplo" />
          </View>
          <Badge title="Local" />
        </View>
        <View style={styles.grid}>
          <Metric label="Fase estimada" value="Sueño ligero" />
          <Metric label="Movimiento" value="Bajo" />
          <Metric label="Alarma inteligente" value="07:30" />
          <Metric label="Confianza" value="Media" />
        </View>
        <Text style={[styles.small, { color: colors.muted, marginTop: 14 }]}>Sleep sound · Ruido marrón · fade-out</Text>
        <View style={[styles.bar, { backgroundColor: colors.surface2 }]} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: 38 }}>
          <View style={[styles.barFill, { backgroundColor: colors.primary, width: '38%' }]} />
        </View>
        <Button title="⏹️ Terminar sueño" variant="danger" />
      </Card>

      <Card>
        <SectionTitle title="Ajustes rápidos" />
        <SwitchRow title="Seguimiento por acelerómetro" initialValue />
        <SwitchRow title="Audio opcional on-device" />
        <SwitchRow title="No guardar audio" initialValue />
        <SwitchRow title="No enviar datos" initialValue />
      </Card>

      <Card>
        <SectionTitle title="Nota y factores" />
        <Text style={[styles.label, { color: colors.text }]} nativeID="sleepNoteLabel">
          Nota de esta noche
        </Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Ej. cafeína temprana, estrés, dolor, dormiste siesta..."
          placeholderTextColor={colors.muted}
          accessibilityLabel="Nota de esta noche"
          accessibilityLabelledBy="sleepNoteLabel"
          multiline
          style={[
            styles.input,
            { color: colors.text, backgroundColor: colors.surface, borderColor: colors.line },
          ]}
        />
        <View style={styles.chipRow}>
          <Chip title="☕ Cafeína" />
          <Chip title="🍷 Alcohol" />
          <Chip title="🏃 Ejercicio" />
          <Chip title="😰 Estrés" />
          <Chip title="📱 Pantalla" />
          <Chip title="🤕 Dolor" />
          <Chip title="💊 Medicación" />
          <Chip title="☀️ Luz" />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 12 },
  flex: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  small: { fontSize: 13 },
  bar: { height: 10, borderRadius: 999, overflow: 'hidden', marginTop: 8 },
  barFill: { height: '100%', borderRadius: 999 },
  label: { fontWeight: '700', fontSize: 14, marginBottom: 6 },
  input: {
    minHeight: 92,
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
    fontSize: 16,
    textAlignVertical: 'top',
    marginBottom: 12,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap' },
});
