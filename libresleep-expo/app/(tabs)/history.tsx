import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/Screen';
import { Button, Card, Chip, Notice, SectionTitle, useTheme } from '@/components';

export default function HistoryScreen() {
  const router = useRouter();
  const colors = useTheme();

  return (
    <Screen title="Historial" subtitle="Datos locales · exportables · sin cuenta">
      <Card>
        <View style={styles.list}>
          <View style={[styles.listItem, { backgroundColor: colors.surface2 }]}>
            <View style={styles.flex}>
              <Text style={[styles.itemTitle, { color: colors.text }]}>Anoche · 7h 12m</Text>
              <Text style={[styles.small, { color: colors.muted }]}>Score 82 · Eficiencia 91% · Confianza media</Text>
            </View>
            <Text style={{ color: colors.muted }}>›</Text>
          </View>
          <View style={[styles.listItem, { backgroundColor: colors.surface2 }]}>
            <View style={styles.flex}>
              <Text style={[styles.itemTitle, { color: colors.text }]}>Hace 2 noches · 6h 41m</Text>
              <Text style={[styles.small, { color: colors.muted }]}>Score 76 · 2 awakenings · Nota: estrés</Text>
            </View>
            <Text style={{ color: colors.muted }}>›</Text>
          </View>
          <View style={[styles.listItem, { backgroundColor: colors.surface2 }]}>
            <View style={styles.flex}>
              <Text style={[styles.itemTitle, { color: colors.text }]}>Hace 3 noches · 8h 02m</Text>
              <Text style={[styles.small, { color: colors.muted }]}>Score 88 · Profundo est. 21% · REM est. 24%</Text>
            </View>
            <Text style={{ color: colors.muted }}>›</Text>
          </View>
        </View>
      </Card>

      <Card>
        <SectionTitle title="Diario" />
        <View style={styles.chipRow}>
          <Chip title="Notas" selected />
          <Chip title="Dreams" />
          <Chip title="Factores" />
          <Chip title="Tags" />
        </View>
        <Notice>No se inventan métricas. Con pocos datos aparece “datos insuficientes”. No es consejo médico.</Notice>
        <Button title="Ver insights" variant="secondary" onPress={() => router.push('/insights')} />
      </Card>

      <Card>
        <SectionTitle title="Datos" />
        <View style={styles.twoCols}>
          <Button title="Exportar JSON" variant="secondary" />
          <Button title="Exportar CSV" variant="secondary" />
        </View>
        <View style={styles.twoCols}>
          <Button title="Importar" variant="secondary" />
          <Button title="Borrar todo" variant="danger" />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  listItem: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, padding: 12 },
  flex: { flex: 1 },
  itemTitle: { fontWeight: '800', fontSize: 15 },
  small: { fontSize: 13, lineHeight: 18 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  twoCols: { flexDirection: 'row', gap: 10, marginTop: 10 },
});
