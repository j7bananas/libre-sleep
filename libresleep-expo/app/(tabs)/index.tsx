import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/Screen';
import { Badge, Button, Card, Metric, Notice, SectionTitle, useTheme } from '@/components';

export default function HomeScreen() {
  const router = useRouter();
  const colors = useTheme();

  return (
    <Screen title="Buenas noches" subtitle="Programa una alarma inteligente, usa sonidos para dormir y revisa tus estadísticas locales.">
      <Card>
        <View style={styles.rowWrap}>
          <Badge title="Sin internet · sin cuenta · sin anuncios" />
          <Badge title="No médico" />
        </View>

        <View style={styles.row}>
          <View style={styles.flex}>
            <Text style={[styles.small, { color: colors.muted }]}>Próxima alarma</Text>
            <Text style={[styles.big, { color: colors.text }]}>07:30</Text>
            <Text style={[styles.small, { color: colors.muted }]}>Smart window 30 min · vibración + sonido</Text>
          </View>
          <View
            style={[styles.score, { backgroundColor: colors.primarySoft, borderColor: colors.line }]}
            accessible
            accessibilityLabel="Sleep score de ejemplo 82"
          >
            <Text style={[styles.scoreText, { color: colors.primary }]}>82</Text>
          </View>
        </View>

        <Button title="🌙 Dormir ahora" onPress={() => router.push('/sleep')} />
        <Button title="⏰ Nueva alarma" variant="secondary" onPress={() => router.push('/alarms')} />
      </Card>

      <Card>
        <SectionTitle title="Anoche · estimación local" />
        <View style={styles.grid}>
          <Metric label="Duración" value="7h 12m" />
          <Metric label="Eficiencia" value="91%" />
          <Metric label="Sueño ligero" value="52%" />
          <Metric label="Profundo est." value="19%" />
          <Metric label="REM est." value="22%" />
          <Metric label="Confianza" value="Media" />
        </View>
        <View
          style={styles.stageTrack}
          accessible
          accessibilityRole="image"
          accessibilityLabel="Ejemplo de fases estimadas durante la noche"
        >
          <View style={[styles.stage, styles.awake]} />
          <View style={[styles.stage, styles.light]} />
          <View style={[styles.stage, styles.deep]} />
          <View style={[styles.stage, styles.deep]} />
          <View style={[styles.stage, styles.light]} />
          <View style={[styles.stage, styles.rem]} />
          <View style={[styles.stage, styles.light]} />
          <View style={[styles.stage, styles.deep]} />
          <View style={[styles.stage, styles.rem]} />
          <View style={[styles.stage, styles.light]} />
          <View style={[styles.stage, styles.rem]} />
          <View style={[styles.stage, styles.awake]} />
        </View>
      </Card>

      <Card>
        <SectionTitle title="Sonidos para dormir" />
        <Text style={[styles.small, { color: colors.muted, marginBottom: 12 }]}>
          Sintetizados en el dispositivo. Sin descargas ni red.
        </Text>
        <View style={styles.twoCols}>
          <Button title="🌧️ Lluvia" variant="secondary" onPress={() => router.push('/sounds')} />
          <Button title="🌊 Ruido marrón" variant="secondary" onPress={() => router.push('/sounds')} />
        </View>
      </Card>

      <Card>
        <SectionTitle title="Privacidad" />
        <Notice>
          Todo se guarda localmente. No hay permiso INTERNET, backend, registro, telemetría, ni servicios propietarios. Las fases son
          estimadas y no son diagnóstico médico.
        </Notice>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 14 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  flex: { flex: 1 },
  big: { fontSize: 32, fontWeight: '900', letterSpacing: -1 },
  small: { fontSize: 13, lineHeight: 18 },
  score: { width: 94, height: 94, borderRadius: 28, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  scoreText: { fontSize: 30, fontWeight: '900' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  twoCols: { flexDirection: 'row', gap: 10 },
  stageTrack: { flexDirection: 'row', alignItems: 'flex-end', height: 74, gap: 4, marginTop: 12 },
  stage: { flex: 1, borderRadius: 8, backgroundColor: '#7aa7ff', opacity: 0.85 },
  awake: { height: 28, backgroundColor: '#b42318' },
  light: { height: 46, backgroundColor: '#7aa7ff' },
  deep: { height: 66, backgroundColor: '#3155c6' },
  rem: { height: 54, backgroundColor: '#18a999' },
});
