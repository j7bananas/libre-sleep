import { useMemo, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Circle } from 'react-native-svg';
import { Screen, Card, Row, Eyebrow, Btn, Chip, Seg, Ring, useToast } from '@/ui';
import { Icon } from '@/icons';
import { useStore } from '@/store';
import { C, F } from '@/theme';
import { DAY_NAMES, pad, shortDate, todayISO } from '@/date';
import { nightSegments, qualityBand, segmentColor, verdict } from '@/sleep';
import type { Night } from '@/types';

type DataView = 'history' | 'insights';
type Filter = 'all' | 'good' | 'fair' | 'poor';

const bandColor = (q: number) => (q >= 82 ? C.good : q >= 70 ? C.fair : C.poor);

export default function DataScreen() {
  const router = useRouter();
  const toast = useToast();
  const { state, updateNight, removeNight, restoreNight } = useStore();
  const [view, setView] = useState<DataView>('history');
  const [filter, setFilter] = useState<Filter>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const [period, setPeriod] = useState<7 | 30>(7);

  const nights = useMemo(
    () => [...state.nights].sort((a, b) => b.date.localeCompare(a.date)),
    [state.nights],
  );

  const filtered = nights.filter((n) => filter === 'all' || qualityBand(n.quality) === filter);

  const exportCsv = () => {
    if (!nights.length) {
      toast.show('Aún no hay noches que exportar');
      return;
    }
    const head = 'fecha,duracion_min,calidad,profundo,ligero,rem,despierto,nota\n';
    const rows = nights
      .map((n) =>
        [
          n.date,
          n.durMin,
          n.quality,
          n.stages.deep,
          n.stages.light,
          n.stages.rem,
          n.stages.awake,
          `"${(n.note || '').replace(/"/g, "'")}"`,
        ].join(','),
      )
      .join('\n');
    void Share.share({ message: head + rows, title: 'Libre Sleep · noches.csv' }).catch(() => undefined);
    toast.show('CSV preparado para compartir');
  };

  const exportJson = () => {
    if (!nights.length) {
      toast.show('Aún no hay noches que exportar');
      return;
    }
    void Share.share({ message: JSON.stringify(nights, null, 2), title: 'Libre Sleep · noches.json' }).catch(
      () => undefined,
    );
    toast.show('JSON preparado para compartir');
  };

  return (
    <Screen>
      <View style={{ marginBottom: 14 }}>
        <Eyebrow>TU DESCANSO</Eyebrow>
        <Text style={styles.title}>Datos</Text>
        <Text style={styles.subtitle}>Historial y tendencias · todo local</Text>
      </View>

      <View style={{ marginBottom: 16 }}>
        <Seg
          options={[
            { value: 'history', label: 'Historial' },
            { value: 'insights', label: 'Insights' },
          ]}
          value={view}
          onChange={setView}
        />
      </View>

      {view === 'history' ? (
        <>
          <Row style={{ gap: 8, marginBottom: 12 }}>
            {(
              [
                ['all', 'Todas'],
                ['good', 'Buenas'],
                ['fair', 'Regulares'],
                ['poor', 'Flojas'],
              ] as [Filter, string][]
            ).map(([value, label]) => (
              <Chip key={value} title={label} selected={filter === value} onPress={() => setFilter(value)} />
            ))}
          </Row>

          {filtered.length === 0 ? (
            <Card style={{ alignItems: 'center', paddingVertical: 30 }}>
              <View style={styles.emptyIcon}>
                <Icon name="chart" size={26} color={C.champagne} />
              </View>
              <Text style={styles.emptyTitle}>
                {nights.length ? 'Sin noches con este filtro' : 'Tu historial empieza vacío'}
              </Text>
              <Text style={styles.emptyBody}>
                {nights.length
                  ? 'Prueba con otro filtro para ver tus noches.'
                  : 'Registra una noche desde Sueño. Solo se guarda lo que decidas registrar.'}
              </Text>
              {!nights.length ? (
                <Btn
                  title="Registrar una noche"
                  icon="moon"
                  onPress={() => router.push('/sleep')}
                  style={{ marginTop: 16, alignSelf: 'stretch' }}
                />
              ) : null}
            </Card>
          ) : (
            filtered.map((night) => (
              <NightCard
                key={night.id}
                night={night}
                open={openId === night.id}
                onToggle={() => setOpenId(openId === night.id ? null : night.id)}
                onNote={(note) => {
                  updateNight(night.id, { note });
                  toast.show('Nota guardada');
                }}
                onDelete={() => {
                  const removed = removeNight(night.id);
                  if (openId === night.id) setOpenId(null);
                  toast.show('Noche eliminada', removed ? { label: 'Deshacer', onPress: () => restoreNight(removed) } : undefined);
                }}
              />
            ))
          )}

          <Row style={{ gap: 10, marginTop: 4 }}>
            <Btn title="JSON" icon="check" variant="secondary" small style={{ flex: 1 }} onPress={exportJson} />
            <Btn title="CSV" icon="check" variant="secondary" small style={{ flex: 1 }} onPress={exportCsv} />
          </Row>
          <Text style={styles.fineprint}>Exportar abre el menú del sistema para compartir. Nada se sube solo.</Text>
        </>
      ) : (
        <Insights period={period} setPeriod={setPeriod} nights={nights} onRegister={() => router.push('/sleep')} />
      )}
    </Screen>
  );
}

function NightCard({
  night,
  open,
  onToggle,
  onNote,
  onDelete,
}: {
  night: Night;
  open: boolean;
  onToggle: () => void;
  onNote: (note: string) => void;
  onDelete: () => void;
}) {
  const [note, setNote] = useState(night.note);
  const [armed, setArmed] = useState(false);

  const label =
    night.date === todayISO(0) ? 'Esta noche' : night.date === todayISO(-1) ? 'Anoche' : shortDate(night.date);

  return (
    <Card style={{ padding: 0, overflow: 'hidden', marginBottom: 10 }}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${night.quality} de calidad`}
        accessibilityState={{ expanded: open }}
        style={styles.nightHead}
      >
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text numberOfLines={1} style={styles.nightDate}>
            {label}
          </Text>
          <Text numberOfLines={1} style={styles.nightMeta}>
            {Math.floor(night.durMin / 60)} h {pad(night.durMin % 60)} min ·{' '}
            {night.wakes == null ? 'sin sensor de despertares' : `${night.wakes} despertares`}
          </Text>
        </View>
        <View style={[styles.qBadge, { borderColor: bandColor(night.quality) + '66' }]}>
          <Text style={[styles.qText, { color: bandColor(night.quality) }]}>{night.quality}</Text>
        </View>
        <View style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }}>
          <Icon name="chevron" size={17} color={C.faint} />
        </View>
      </Pressable>

      {open ? (
        <View style={styles.nightBody}>
          <View style={styles.hypno}>
            {nightSegments(night, 44).map((s, i) => (
              <View
                key={i}
                style={{
                  flex: 1,
                  height: s === 'awake' ? '22%' : s === 'light' ? '48%' : s === 'rem' ? '72%' : '100%',
                  backgroundColor: segmentColor[s],
                  borderRadius: 1.5,
                  opacity: 0.9,
                }}
              />
            ))}
          </View>

          <Row style={{ flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {[
              ['Profundo', night.stages.deep, '#6f7fe0'],
              ['Ligero', night.stages.light, '#b3a9ff'],
              ['REM', night.stages.rem, '#7fe0c3'],
              ['Despierto', night.stages.awake, '#f0b178'],
            ].map(([stage, value, color]) => (
              <View key={String(stage)} style={styles.stageItem}>
                <View style={[styles.stageDot, { backgroundColor: String(color) }]} />
                <Text style={styles.stageText}>
                  {stage} <Text style={{ color: C.text }}>{value}%</Text>
                </Text>
              </View>
            ))}
          </Row>

          <Eyebrow style={{ marginTop: 14, marginBottom: 6 }}>NOTA DE LA NOCHE</Eyebrow>
          <TextInput
            value={note}
            onChangeText={setNote}
            onBlur={() => {
              if (note !== night.note) onNote(note.trim().slice(0, 400));
            }}
            placeholder="Añade un comentario…"
            placeholderTextColor={C.faint}
            selectionColor={C.champagne}
            multiline
            maxFontSizeMultiplier={1.4}
            accessibilityLabel="Nota de la noche"
            style={styles.note}
          />

          <Row style={{ justifyContent: 'space-between', marginTop: 10 }}>
            <Text style={styles.tags}>
              {night.tags.length ? night.tags.join(' · ') : 'Sin factores marcados'}
            </Text>
            <Pressable
              onPress={() => {
                if (!armed) {
                  setArmed(true);
                  setTimeout(() => setArmed(false), 5000);
                  return;
                }
                onDelete();
              }}
              accessibilityRole="button"
              hitSlop={8}
            >
              <Text style={styles.deleteText}>{armed ? '¿Seguro?' : 'Eliminar'}</Text>
            </Pressable>
          </Row>
        </View>
      ) : null}
    </Card>
  );
}

function Insights({
  period,
  setPeriod,
  nights,
  onRegister,
}: {
  period: 7 | 30;
  setPeriod: (value: 7 | 30) => void;
  nights: Night[];
  onRegister: () => void;
}) {
  const shown = [...nights].sort((a, b) => a.date.localeCompare(b.date)).slice(-period);

  if (!shown.length) {
    return (
      <>
        <View style={{ marginBottom: 14 }}>
          <Seg
            options={[
              { value: '7', label: '7 noches' },
              { value: '30', label: '30 noches' },
            ]}
            value={String(period) as '7' | '30'}
            onChange={(value) => setPeriod(Number(value) as 7 | 30)}
          />
        </View>
        <Card style={{ alignItems: 'center', paddingVertical: 30 }}>
          <View style={styles.emptyIcon}>
            <Icon name="sparkle" size={26} color={C.champagne} />
          </View>
          <Text style={styles.emptyTitle}>Aún no hay tendencias</Text>
          <Text style={styles.emptyBody}>
            Aquí aparecerá la duración de cada noche, tu calidad media y las fases estimadas cuando
            empieces a registrar.
          </Text>
          <Btn title="Registrar una noche" icon="moon" onPress={onRegister} style={{ marginTop: 16, alignSelf: 'stretch' }} />
        </Card>
      </>
    );
  }

  const avgDur = Math.round(shown.reduce((s, n) => s + n.durMin, 0) / shown.length);
  const avgQ = Math.round(shown.reduce((s, n) => s + n.quality, 0) / shown.length);
  const best = shown.reduce((a, b) => (b.quality > a.quality ? b : a));
  const mean = avgDur;
  const sd = Math.sqrt(shown.reduce((s, n) => s + (n.durMin - mean) ** 2, 0) / shown.length);
  const consistency = Math.max(55, Math.min(99, Math.round(100 - sd / 6)));
  const last = shown[shown.length - 1];
  const delta = last.durMin - avgDur;

  const avgStages = {
    deep: Math.round(shown.reduce((s, n) => s + n.stages.deep, 0) / shown.length),
    light: Math.round(shown.reduce((s, n) => s + n.stages.light, 0) / shown.length),
    rem: Math.round(shown.reduce((s, n) => s + n.stages.rem, 0) / shown.length),
    awake: Math.round(shown.reduce((s, n) => s + n.stages.awake, 0) / shown.length),
  };
  const totalStages = avgStages.deep + avgStages.light + avgStages.rem + avgStages.awake || 1;
  const pct = (v: number) => Math.round((v / totalStages) * 100);

  const chart = shown.slice(-14);
  const durs = chart.map((n) => n.durMin);
  const lo = Math.min(...durs);
  const hi = Math.max(...durs);

  return (
    <>
      <View style={{ marginBottom: 14 }}>
        <Seg
          options={[
            { value: '7', label: '7 noches' },
            { value: '30', label: '30 noches' },
          ]}
          value={String(period) as '7' | '30'}
          onChange={(value) => setPeriod(Number(value) as 7 | 30)}
        />
      </View>

      <Card>
        <Row style={{ justifyContent: 'space-between', gap: 12 }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Eyebrow>DURACIÓN MEDIA</Eyebrow>
            <Text style={styles.metricBig}>{Math.floor(avgDur / 60)} h {pad(avgDur % 60)}</Text>
            <Text style={styles.meta}>en {shown.length} {shown.length === 1 ? 'noche' : 'noches'}</Text>
          </View>
          <Ring value={avgQ} label={String(avgQ)} />
        </Row>
        <View style={styles.hairline} />
        <Row style={{ gap: 10 }}>
          <Mini label="Mejor noche" value={`${shortDate(best.date)} · ${best.quality}`} />
          <Mini label="Constancia" value={`${consistency} %`} />
        </Row>
      </Card>

      <Card>
        <Eyebrow style={{ marginBottom: 10 }}>DURACIÓN POR NOCHE</Eyebrow>
        <Row style={{ alignItems: 'flex-end', height: 120, gap: 6 }}>
          {chart.map((night) => {
            const h = 24 + Math.round(((night.durMin - lo) / Math.max(1, hi - lo)) * 66);
            const d = new Date(night.date + 'T12:00:00');
            return (
              <View key={night.id} style={{ flex: 1, alignItems: 'center', gap: 5, height: '100%', justifyContent: 'flex-end' }}>
                <View
                  style={{
                    width: '100%',
                    height: `${h}%`,
                    borderRadius: 4,
                    backgroundColor: night.quality >= 82 ? C.champagne : C.lilac,
                    opacity: night.quality >= 82 ? 0.95 : 0.7,
                  }}
                />
                <Text style={styles.chartLabel}>
                  {period === 7 ? DAY_NAMES[d.getDay()][0] : String(d.getDate())}
                </Text>
              </View>
            );
          })}
        </Row>
      </Card>

      <Card>
        <Eyebrow style={{ marginBottom: 12 }}>FASES ESTIMADAS</Eyebrow>
        <Row style={{ gap: 18, alignItems: 'center' }}>
          <Donut stages={avgStages} />
          <View style={{ flex: 1, gap: 8 }}>
            {[
              ['Profundo', pct(avgStages.deep), '#6f7fe0'],
              ['Ligero', pct(avgStages.light), '#b3a9ff'],
              ['REM', pct(avgStages.rem), '#7fe0c3'],
              ['Despierto', pct(avgStages.awake), '#f0b178'],
            ].map(([label, value, color]) => (
              <Row key={String(label)} style={{ gap: 8 }}>
                <View style={[styles.stageDot, { backgroundColor: String(color) }]} />
                <Text style={[styles.meta, { flex: 1 }]}>{label}</Text>
                <Text style={styles.stageValue}>{value}%</Text>
              </Row>
            ))}
          </View>
        </Row>
      </Card>

      <Card>
        <Eyebrow style={{ marginBottom: 8 }}>LECTURA RÁPIDA</Eyebrow>
        <Text style={styles.body}>
          {shown.length < 2
            ? 'Con una sola noche aún no hay comparación. Registra otra para ver tu tendencia.'
            : delta >= 0
              ? `La última noche dormiste ${delta} min más que tu media de ${Math.floor(avgDur / 60)} h ${pad(avgDur % 60)}.`
              : `La última noche dormiste ${Math.abs(delta)} min menos que tu media de ${Math.floor(avgDur / 60)} h ${pad(avgDur % 60)}.`}
        </Text>
        <Text style={styles.fineprint}>
          Fases y calidad estimadas a partir de la duración real. Sin sensores ni diagnóstico médico.
        </Text>
      </Card>
    </>
  );
}

function Donut({ stages }: { stages: { deep: number; light: number; rem: number; awake: number } }) {
  const size = 110;
  const stroke = 13;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const total = stages.deep + stages.light + stages.rem + stages.awake || 1;
  const parts = [
    { value: stages.deep, color: '#6f7fe0' },
    { value: stages.light, color: '#b3a9ff' },
    { value: stages.rem, color: '#7fe0c3' },
    { value: stages.awake, color: '#f0b178' },
  ];
  let offset = 0;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke="rgba(238,233,221,0.07)" strokeWidth={stroke} fill="none" />
        {parts.map((part, i) => {
          const length = (part.value / total) * circ;
          const dash = `${Math.max(0, length - 2)} ${circ}`;
          const dashOffset = -offset;
          offset += length;
          return (
            <Circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={part.color}
              strokeWidth={stroke}
              fill="none"
              strokeDasharray={dash}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              strokeLinecap="butt"
            />
          );
        })}
      </Svg>
      <Text style={styles.donutLabel}>{verdict(stages.deep + stages.rem)}</Text>
    </View>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.mini}>
      <Text numberOfLines={1} style={styles.miniLabel}>
        {label}
      </Text>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={styles.miniValue}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: F.serif, fontSize: 34, lineHeight: 38, color: C.text, letterSpacing: -0.8, marginTop: 2 },
  subtitle: { fontFamily: F.sans, fontSize: 12, color: C.muted, marginTop: 3 },
  emptyIcon: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.champagneSoft,
    borderWidth: 1,
    borderColor: 'rgba(232,213,171,0.3)',
    marginBottom: 14,
  },
  emptyTitle: { fontFamily: F.serif, fontSize: 23, color: C.text, textAlign: 'center' },
  emptyBody: {
    fontFamily: F.sans,
    fontSize: 12.5,
    lineHeight: 19,
    color: C.muted,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 14,
  },
  nightHead: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 15 },
  nightDate: { fontFamily: F.sansSemi, fontSize: 14.5, color: C.text },
  nightMeta: { fontFamily: F.sans, fontSize: 11.5, color: C.muted, marginTop: 2 },
  qBadge: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 4 },
  qText: { fontFamily: F.serif, fontSize: 17 },
  nightBody: { paddingHorizontal: 15, paddingBottom: 15 },
  hypno: { flexDirection: 'row', alignItems: 'flex-end', height: 58, gap: 1.5 },
  stageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(238,233,221,0.04)',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  stageDot: { width: 7, height: 7, borderRadius: 4 },
  stageText: { fontFamily: F.sansMedium, fontSize: 10.5, color: C.muted },
  note: {
    minHeight: 64,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.line2,
    backgroundColor: 'rgba(238,233,221,0.035)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: C.text,
    fontFamily: F.sans,
    fontSize: 13,
    textAlignVertical: 'top',
  },
  tags: { fontFamily: F.sans, fontSize: 10.5, color: C.faint, flex: 1 },
  deleteText: { fontFamily: F.sansBold, fontSize: 11.5, color: C.poor },
  metricBig: { fontFamily: F.serif, fontSize: 38, lineHeight: 42, color: C.text, letterSpacing: -0.8, marginTop: 2 },
  meta: { fontFamily: F.sans, fontSize: 12, color: C.muted },
  hairline: { height: 1, backgroundColor: C.line, marginVertical: 14 },
  mini: {
    flex: 1,
    backgroundColor: 'rgba(238,233,221,0.035)',
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    padding: 10,
    minHeight: 58,
    justifyContent: 'space-between',
  },
  miniLabel: { fontFamily: F.sansMedium, fontSize: 10, color: C.faint },
  miniValue: { fontFamily: F.sansSemi, fontSize: 12.5, color: C.text, marginTop: 3 },
  chartLabel: { fontFamily: F.sansMedium, fontSize: 9, color: C.faint },
  stageValue: { fontFamily: F.sansSemi, fontSize: 12, color: C.text },
  body: { fontFamily: F.sans, fontSize: 13, lineHeight: 20, color: C.text },
  fineprint: { marginTop: 12, fontFamily: F.sans, fontSize: 10.5, lineHeight: 15, color: C.faint },
  donutLabel: { fontFamily: F.serif, fontSize: 15, color: C.text },
});
