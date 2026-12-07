import { StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/Screen';
import { Button, Card, SectionTitle, SwitchRow, useTheme } from '@/components';

const sounds = [
  { icon: '🌧️', title: 'Lluvia', subtitle: 'Sintetizada' },
  { icon: '🌊', title: 'Ruido marrón', subtitle: 'Profundo' },
  { icon: '⚪', title: 'Ruido rosa', subtitle: 'Equilibrado' },
  { icon: '🌬️', title: 'Ventilador', subtitle: 'Hum suave' },
  { icon: '🏖️', title: 'Océano', subtitle: 'LFO + oleaje' },
];

export default function SoundsScreen() {
  const colors = useTheme();

  return (
    <Screen title="Sonidos para dormir" subtitle="Sintetizados localmente, sin internet, sin audio con copyright.">
      <Card>
        <View style={styles.list}>
          {sounds.map((sound) => (
            <View key={sound.title} style={[styles.soundCard, { backgroundColor: colors.surface2 }]}>
              <Text style={styles.icon} accessibilityElementsHidden>
                {sound.icon}
              </Text>
              <View style={styles.flex}>
                <Text style={[styles.itemTitle, { color: colors.text }]}>{sound.title}</Text>
                <Text style={[styles.small, { color: colors.muted }]}>{sound.subtitle}</Text>
              </View>
              <Button title="▶" variant="ghost" accessibilityLabel={`Reproducir ${sound.title}`} />
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <SectionTitle title="Temporizador" />
        <Text style={[styles.label, { color: colors.text }]}>Detener después de</Text>
        <View style={styles.chipRow}>
          <View style={styles.chip}><Text style={[styles.chipText, { color: colors.text }]}>15 min</Text></View>
          <View style={[styles.chip, { borderColor: colors.primary, backgroundColor: colors.primarySoft }]}><Text style={[styles.chipText, { color: colors.primary }]}>30 min</Text></View>
          <View style={styles.chip}><Text style={[styles.chipText, { color: colors.text }]}>60 min</Text></View>
          <View style={styles.chip}><Text style={[styles.chipText, { color: colors.text }]}>Sin límite</Text></View>
        </View>

        <Text style={[styles.label, { color: colors.text }]}>Fade-out</Text>
        <View style={styles.chipRow}>
          <View style={styles.chip}><Text style={[styles.chipText, { color: colors.text }]}>10 s</Text></View>
          <View style={[styles.chip, { borderColor: colors.primary, backgroundColor: colors.primarySoft }]}><Text style={[styles.chipText, { color: colors.primary }]}>30 s</Text></View>
          <View style={styles.chip}><Text style={[styles.chipText, { color: colors.text }]}>60 s</Text></View>
        </View>

        <Text style={[styles.label, { color: colors.text }]}>Volumen</Text>
        <SwitchRow title="Volumen moderado" initialValue />
        <View style={styles.twoCols}>
          <Button title="Iniciar" />
          <Button title="Detener" variant="secondary" />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  soundCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, padding: 12 },
  icon: { fontSize: 22, width: 44, textAlign: 'center' },
  flex: { flex: 1 },
  itemTitle: { fontWeight: '800', fontSize: 15 },
  small: { fontSize: 13, lineHeight: 18 },
  label: { fontWeight: '700', fontSize: 14, marginBottom: 6, marginTop: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: { minHeight: 44, borderRadius: 999, borderWidth: 1, borderColor: '#d9deea', paddingHorizontal: 12, justifyContent: 'center' },
  chipText: { fontWeight: '700', fontSize: 13 },
  twoCols: { flexDirection: 'row', gap: 10, marginTop: 10 },
});
