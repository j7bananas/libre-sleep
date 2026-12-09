import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { Screen, Card, Row, Eyebrow, Btn, Chip, Sheet, useToast } from '@/ui';
import { Icon } from '@/icons';
import { useStore } from '@/store';
import { C, F } from '@/theme';
import { daysText, nextOccurrence, pad, to12 } from '@/date';
import { estimateQuality } from '@/sleep';
import type { Alarm, Night } from '@/types';

const TAGS = ['Cafeína', 'Alcohol', 'Ejercicio', 'Estrés', 'Pantalla', 'Dolor', 'Medicación', 'Luz'];

const phaseFor = (elapsedMin: number) => {
  const cycle = Math.floor(elapsedMin / 45) % 4;
  return ['Ligero', 'Profundo', 'Ligero', 'REM'][cycle] ?? 'Ligero';
};

export default function SleepScreen() {
  const router = useRouter();
  const toast = useToast();
  const { state, startSession, stopSession } = useStore();
  const [note, setNote] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [summary, setSummary] = useState<Night | null>(null);
  const reduceMotion = state.settings.reduceMotion;
  const session = state.session;
  const scale = useState(() => new Animated.Value(1))[0];
  const glow = useState(() => new Animated.Value(0.35))[0];

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!session || !state.settings.keepAwake) return;
    void activateKeepAwakeAsync().catch(() => undefined);
    return () => {
      void deactivateKeepAwake().catch(() => undefined);
    };
  }, [session, state.settings.keepAwake]);

  useEffect(() => {
    if (!session || reduceMotion) return;
    const loop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.09, duration: 4200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: 4200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(glow, { toValue: 0.8, duration: 4200, useNativeDriver: true }),
          Animated.timing(glow, { toValue: 0.35, duration: 4200, useNativeDriver: true }),
        ]),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [glow, reduceMotion, scale, session]);

  const next = useMemo(() => {
    const list = state.alarms
      .filter((a) => a.enabled && a.days.length)
      .map((alarm) => ({ alarm, when: nextOccurrence(alarm.time, alarm.days) }))
      .filter((x): x is { alarm: Alarm; when: Date } => Boolean(x.when));
    list.sort((a, b) => a.when.getTime() - b.when.getTime());
    return list[0] ?? null;
  }, [state.alarms]);

  const elapsedSec = session ? Math.max(0, Math.floor((now - session.start) / 1000)) : 0;
  const elapsedMin = Math.floor(elapsedSec / 60);
  const quality = estimateQuality(Math.max(1, elapsedMin));

  const onStart = () => {
    startSession();
    toast.show('Seguimiento iniciado · deja el teléfono junto a la cama');
  };

  const onStop = () => {
    const night = stopSession(note, tags);
    if (!night) return;
    setNote('');
    setTags([]);
    if (state.settings.summary) setSummary(night);
    else toast.show('Noche guardada en Datos');
  };

  const toggleTag = (tag: string) =>
    setTags((current) => (current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag]));

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between', marginBottom: 16 }}>
        <View style={{ flex: 1 }}>
          <Eyebrow>{session ? 'SEGUIMIENTO EN CURSO' : 'SEGUIMIENTO'}</Eyebrow>
          <Text maxFontSizeMultiplier={1.15} style={styles.title}>
            {session ? (
              <>
                Buen <Text style={styles.titleItalic}>descanso</Text>
              </>
            ) : (
              <>
                Esta <Text style={styles.titleItalic}>noche</Text>
              </>
            )}
          </Text>
        </View>
        {session ? (
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>EN VIVO</Text>
          </View>
        ) : null}
      </Row>

      {session ? (
        <>
          <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
            <View style={styles.pulseWrap}>
              <Animated.View
                style={[styles.pulse, { transform: [{ scale }], opacity: glow }]}
                pointerEvents="none"
              />
              <Svg width="100%" height={74} viewBox="0 0 300 74">
                <Path
                  d="M2 38 C 22 14, 40 60, 60 38 S 98 16, 118 38 S 156 58, 176 38 S 214 18, 234 38 S 274 56, 298 38"
                  stroke="rgba(232,213,171,0.8)"
                  strokeWidth={2}
                  fill="none"
                  strokeLinecap="round"
                />
                <Path
                  d="M2 44 C 26 30, 44 56, 66 44 S 106 32, 128 44 S 168 54, 190 44 S 230 34, 250 44 S 282 52, 298 44"
                  stroke="rgba(179,169,255,0.45)"
                  strokeWidth={1.4}
                  fill="none"
                  strokeLinecap="round"
                />
              </Svg>
            </View>
            <Text style={styles.elapsed}>
              {pad(Math.floor(elapsedSec / 3600))}:{pad(Math.floor((elapsedSec % 3600) / 60))}:{pad(elapsedSec % 60)}
            </Text>
            <Text style={styles.elapsedLabel}>
              {elapsedMin < 1 ? 'Sesión iniciada' : `${elapsedMin} min de seguimiento`}
            </Text>
          </Card>

          <Row style={{ gap: 10, marginBottom: 14 }}>
            <Stat label="Calidad est." value={String(quality)} />
            <Stat label="Fase est." value={phaseFor(elapsedMin)} />
            <Stat label="Ruido" value="No medido" />
          </Row>

          <Card>
            <Eyebrow style={{ marginBottom: 8 }}>NOTA Y FACTORES</Eyebrow>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Ej. cena ligera, estrés, pantallas tarde…"
              placeholderTextColor={C.faint}
              selectionColor={C.champagne}
              multiline
              maxFontSizeMultiplier={1.4}
              accessibilityLabel="Nota de esta noche"
              style={styles.note}
            />
            <Row style={{ flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
              {TAGS.map((tag) => (
                <Chip key={tag} title={tag} selected={tags.includes(tag)} onPress={() => toggleTag(tag)} />
              ))}
            </Row>
            <Text style={styles.hint}>
              Se guardará con la noche al terminar. Sin micrófono y sin subir nada a internet.
            </Text>
          </Card>

          <Btn title="Terminar noche" variant="danger" icon="check" onPress={onStop} />
        </>
      ) : (
        <>
          <Card>
            <Eyebrow>PRÓXIMA ALARMA</Eyebrow>
            {next ? (
              <>
                <Row style={{ alignItems: 'flex-end', gap: 8, marginTop: 6 }}>
                  <Text style={styles.nextTime}>
                    {to12(next.alarm.time).h12}:{pad(to12(next.alarm.time).minute)}
                  </Text>
                  <Text style={styles.nextMer}>{to12(next.alarm.time).mer}</Text>
                </Row>
                <Text style={styles.meta}>
                  {next.alarm.label || 'Alarma'} · {daysText(next.alarm.days)}
                </Text>
              </>
            ) : (
              <Text style={[styles.meta, { marginTop: 8 }]}>
                No hay alarma activa. Puedes dormir igualmente y crear una en Alarmas.
              </Text>
            )}
            <View style={styles.hairline} />
            <Text style={styles.body}>
              Al pulsar «Dormir ahora» se mide la duración real. La calidad y las fases son una
              estimación a partir del tiempo dormido; no hay sensores de sueño.
            </Text>
          </Card>

          <Btn title="Dormir ahora" icon="moon" onPress={onStart} style={{ marginBottom: 14 }} />

          <Card>
            <Eyebrow style={{ marginBottom: 8 }}>ANTES DE DORMIR</Eyebrow>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Ej. cena ligera, estrés, pantallas tarde…"
              placeholderTextColor={C.faint}
              selectionColor={C.champagne}
              multiline
              maxFontSizeMultiplier={1.4}
              accessibilityLabel="Nota para esta noche"
              style={styles.note}
            />
            <Row style={{ flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
              {TAGS.map((tag) => (
                <Chip key={tag} title={tag} selected={tags.includes(tag)} onPress={() => toggleTag(tag)} />
              ))}
            </Row>
            <Text style={styles.hint}>
              {state.settings.keepAwake
                ? 'La pantalla permanecerá encendida durante el seguimiento (puedes cambiarlo en Ajustes).'
                : 'Consejo: activa «Pantalla encendida» en Ajustes si quieres ver el cronómetro toda la noche.'}
            </Text>
          </Card>

          <Row style={styles.noteRow}>
            <Icon name="info" size={15} color={C.faint} />
            <Text style={styles.noteText}>
              Puedes cerrar la app: el seguimiento continúa al volver. Las alarmas usan notificaciones
              del sistema.
            </Text>
          </Row>
        </>
      )}

      <Sheet
        visible={Boolean(summary)}
        onClose={() => setSummary(null)}
        title={summary && summary.quality >= 82 ? 'Buen descanso' : 'Noche registrada'}
        kicker="RESUMEN"
        footer={
          <Btn
            title="Ver en Datos"
            icon="chart"
            onPress={() => {
              setSummary(null);
              router.push('/data' as any);
            }}
          />
        }
      >
        {summary ? (
          <>
            <Text style={styles.summaryDuration}>
              {Math.floor(summary.durMin / 60)} h {pad(summary.durMin % 60)} min
            </Text>
            <Text style={styles.meta}>
              Duración real medida. Calidad estimada: {summary.quality}/100.
            </Text>
            <View style={{ marginTop: 16, gap: 10 }}>
              <SummaryRow label="Calidad estimada" value={String(summary.quality)} />
              <SummaryRow label="Profundo est." value={`${summary.stages.deep} %`} />
              <SummaryRow label="REM est." value={`${summary.stages.rem} %`} />
              <SummaryRow label="Despertares" value="No medidos" />
              <SummaryRow label="Ruido" value="No medido" />
            </View>
            <Text style={styles.fineprint}>
              Sin sensores ni micrófono: las fases se estiman a partir de la duración. No es
              diagnóstico médico.
            </Text>
          </>
        ) : null}
      </Sheet>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text numberOfLines={2} style={styles.statLabel}>
        {label}
      </Text>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={styles.statValue}>
        {value}
      </Text>
    </View>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <Row style={{ justifyContent: 'space-between', gap: 12 }}>
      <Text style={styles.meta}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </Row>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: F.serif, fontSize: 32, lineHeight: 36, color: C.text, letterSpacing: -0.6, marginTop: 3 },
  titleItalic: { fontFamily: F.serifItalic, color: C.champagne },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(127,224,195,0.4)',
    backgroundColor: 'rgba(127,224,195,0.08)',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.mint },
  liveText: { fontFamily: F.sansBold, fontSize: 9, letterSpacing: 1, color: C.mint },
  pulseWrap: { width: '100%', height: 96, alignItems: 'center', justifyContent: 'center' },
  pulse: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(232,213,171,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(232,213,171,0.18)',
  },
  elapsed: { fontFamily: F.serif, fontSize: 46, color: C.text, letterSpacing: -1, marginTop: 4 },
  elapsedLabel: { fontFamily: F.sans, fontSize: 12, color: C.muted, marginTop: 2 },
  stat: {
    flex: 1,
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 16,
    padding: 12,
    minHeight: 72,
    justifyContent: 'space-between',
  },
  statLabel: { fontFamily: F.sansMedium, fontSize: 10.5, color: C.faint, lineHeight: 14 },
  statValue: { fontFamily: F.serif, fontSize: 18, color: C.text, marginTop: 4 },
  note: {
    minHeight: 86,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.line2,
    backgroundColor: 'rgba(238,233,221,0.035)',
    paddingHorizontal: 13,
    paddingVertical: 12,
    color: C.text,
    fontFamily: F.sans,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  hint: { marginTop: 10, fontFamily: F.sans, fontSize: 11, lineHeight: 16, color: C.faint },
  nextTime: { fontFamily: F.serif, fontSize: 46, lineHeight: 50, color: C.text, letterSpacing: -1.2 },
  nextMer: { fontFamily: F.sansBold, fontSize: 14, color: C.champagne, marginBottom: 8 },
  meta: { fontFamily: F.sans, fontSize: 12.5, color: C.muted, lineHeight: 18 },
  hairline: { height: 1, backgroundColor: C.line, marginVertical: 14 },
  body: { fontFamily: F.sans, fontSize: 12.5, lineHeight: 19, color: C.muted },
  noteRow: { gap: 8, alignItems: 'flex-start', paddingHorizontal: 4 },
  noteText: { flex: 1, fontFamily: F.sans, fontSize: 11, lineHeight: 16, color: C.faint },
  summaryDuration: { fontFamily: F.serif, fontSize: 42, color: C.text, letterSpacing: -1 },
  summaryValue: { fontFamily: F.sansSemi, fontSize: 13, color: C.text },
  fineprint: { marginTop: 16, fontFamily: F.sans, fontSize: 10.5, lineHeight: 15, color: C.faint },
});
