import { StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/Screen';
import { Card, Metric, Notice, SectionTitle, useTheme } from '@/components';

export default function InsightsScreen() {
  const colors = useTheme();

  return (
    <Screen title="Insights" subtitle="Análisis local · correlación no causal · no médico">
      <Card>
        <View style={styles.grid}>
          <Metric label="Sleep need" value="8h 00m" />
          <Metric label="Sleep debt" value="1h 20m" />
          <Metric label="Regularidad" value="86" />
          <Metric label="Social jetlag" value="48 min" />
          <Metric label="Midsleep" value="03:42" />
          <Metric label="Cronotipo est." value="Intermedio" />
        </View>
      </Card>

      <Card>
        <SectionTitle title="Recomendación local" />
        <Text style={[styles.body, { color: colors.muted }]}>
          Para despertar a 07:30 con tu sleep need y latencia estimada, prueba acostarte alrededor de <Text style={{ fontWeight: '900', color: colors.text }}>23:15</Text>. No es garantía.
        </Text>
        <Notice>
          En tus datos, noches con pantalla tarde tienen menor sleep efficiency. Correlación no causal; n de ejemplo. No diagnostica.
        </Notice>
      </Card>

      <Card>
        <SectionTitle title="Score transparente" />
        <Text style={[styles.body, { color: colors.muted }]}>
          Duración 25% · Eficiencia 20% · Latencia 15% · WASO 15% · Fragmentación 10% · Regularidad 10% · Subjetiva 5%. Versión 1. Fórmula pública.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  body: { fontSize: 14, lineHeight: 21, marginBottom: 12 },
});
