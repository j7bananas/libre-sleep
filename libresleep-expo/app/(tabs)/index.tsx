import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Card, Row, Eyebrow, BrandMark, Btn, IconBtn, Chip, Sheet, Toggle, useToast } from '@/ui';
import { Icon } from '@/icons';
import { audioEngine } from '@/audio';
import { useStore } from '@/store';
import { useTour } from '@/tour';
import { C, F } from '@/theme';
import {
  clock12,
  daysText,
  greetingText,
  humanCountdown,
  longDate,
  nextOccurrence,
  pad,
  to12,
  todayISO,
} from '@/date';
import { nightSegments, qualityBand, segmentColor, verdict } from '@/sleep';
import type { Alarm } from '@/types';

type Next = { alarm: Alarm; when: Date } | null;

export default function HomeScreen() {
  const router = useRouter();
  const tour = useTour();
  const toast = useToast();
  const {
    state,
    loaded,
    openName,
    setSetting,
    loadDemo,
    clearHistory,
    exportAll,
  } = useStore();
  const [now, setNow] = useState(() => new Date());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirm, setConfirm] = useState<'demo' | 'clear' | null>(null);
  const confirmTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!loaded || state.profile.onboarded) return;
    const t = setTimeout(() => openName(false), 450);
    return () => clearTimeout(t);
  }, [loaded, openName, state.profile.onboarded]);

  const name = state.profile.name.trim();
  const greeting = greetingText(now);

  const next = useMemo<Next>(() => {
    const list = state.alarms
      .filter((a) => a.enabled && a.days.length)
      .map((alarm) => ({ alarm, when: nextOccurrence(alarm.time, alarm.days) }))
      .filter((x): x is { alarm: Alarm; when: Date } => Boolean(x.when));
    list.sort((a, b) => a.when.getTime() - b.when.getTime());
    return list[0] ?? null;
  }, [state.alarms]);

  const nights = useMemo(
    () => [...state.nights].sort((a, b) => b.date.localeCompare(a.date)),
    [state.nights],
  );
  const last = nights[0];
  const set = useMemo(() => new Set(nights.map((n) => n.date)), [nights]);
  let streak = 0;
  for (let i = 1; i < 366; i++) {
    if (set.has(todayISO(-i))) streak++;
    else break;
  }
  const recent7 = nights.filter((n) => n.date >= todayISO(-6)).length;
  const week = [...nights].slice(0, 7).reverse();
  const weekDurs = week.map((n) => n.durMin);
  const lo = Math.min(...weekDurs, 360);
  const hi = Math.max(...weekDurs, 480);

  const arm = (key: 'demo' | 'clear', run: () => void) => {
    if (confirm === key) {
      setConfirm(null);
      run();
      return;
    }
    setConfirm(key);
    if (confirmTimer.current) clearTimeout(confirmTimer.current);
    confirmTimer.current = setTimeout(() => setConfirm(null), 5000);
  };

  const hero = next ? to12(next.alarm.time) : null;

  return (
    <Screen>
      <Row style={styles.top}>
        <Row style={{ gap: 12, flex: 1, minWidth: 0 }}>
          <BrandMark size={44} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={styles.greet}>
              {greeting}
              {name ? ',' : ''}
            </Text>
            {name ? (
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.62}
                maxFontSizeMultiplier={1.2}
                style={styles.greetName}
              >
                {name}
              </Text>
            ) : null}
            <Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={styles.date}>
              {longDate(now)} · {clock12(now)}
            </Text>
          </View>
        </Row>
        <IconBtn
          icon="gear"
          label="Ajustes"
          onPress={() => setSettingsOpen(true)}
          refProp={(node) => tour.register('settings', node)}
        />
      </Row>

      <Card refProp={(node) => tour.register('hero', node)} style={{ padding: 0, overflow: 'hidden' }}>
        <View style={styles.orbitA} pointerEvents="none" />
        <View style={styles.orbitB} pointerEvents="none" />
        <View style={{ padding: 18 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Eyebrow>PRÓXIMA ALARMA</Eyebrow>
            <View style={[styles.pill, !next && styles.pillOff]}>
              <Text style={[styles.pillText, !next && { color: C.faint }]}>
                {next ? 'ACTIVA' : 'SIN ALARMA'}
              </Text>
            </View>
          </Row>

          {hero ? (
            <>
              <Row style={{ alignItems: 'flex-end', gap: 8, marginTop: 8 }}>
                <Text maxFontSizeMultiplier={1.05} style={styles.heroTime}>
                  {hero.h12}:{pad(hero.minute)}
                </Text>
                <Text style={styles.heroMer}>{hero.mer}</Text>
              </Row>
              <Text style={styles.countdown}>
                {humanCountdown(next!.when.getTime() - now.getTime())} · {daysText(next!.alarm.days)}
              </Text>
              <View style={styles.hairline} />
              <Text maxFontSizeMultiplier={1.3} numberOfLines={2} style={styles.heroMeta}>
                {next!.alarm.label || 'Alarma'} · {next!.alarm.snooze ? `posponer ${next!.alarm.snooze} min` : 'sin posposición'}
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.heroTime, { color: C.faint }]}>—:—</Text>
              <Text style={styles.countdown}>sin alarma activa</Text>
              <Pressable onPress={() => router.push('/alarms')} accessibilityRole="button" hitSlop={8}>
                <Text style={styles.link}>Crear una alarma</Text>
              </Pressable>
            </>
          )}
        </View>
      </Card>

      <Row style={{ gap: 10, marginBottom: 14 }}>
        <Btn
          title="Dormir ahora"
          icon="moon"
          onPress={() => router.push('/sleep')}
          style={{ flex: 1.35 }}
          refProp={(node) => tour.register('sleep', node)}
        />
        <Btn
          title="Nueva alarma"
          icon="plus"
          variant="secondary"
          onPress={() => router.push('/alarms')}
          style={{ flex: 1 }}
        />
      </Row>

      <Card>
        <Row style={{ justifyContent: 'space-between', marginBottom: 10 }}>
          <Eyebrow>ANOCHE</Eyebrow>
          {last ? (
            <View
              style={[
                styles.pill,
                { borderColor: last.quality >= 82 ? 'rgba(143,224,184,0.4)' : 'rgba(232,207,148,0.4)' },
              ]}
            >
              <Text
                style={[
                  styles.pillText,
                  { color: qualityBand(last.quality) === 'good' ? C.good : C.fair },
                ]}
              >
                {verdict(last.quality).toUpperCase()}
              </Text>
            </View>
          ) : null}
        </Row>

        {last ? (
          <>
            <Row style={{ alignItems: 'baseline', gap: 8 }}>
              <Text maxFontSizeMultiplier={1.1} style={styles.bigNum}>
                {Math.floor(last.durMin / 60)} h {pad(last.durMin % 60)}
              </Text>
              <Text style={styles.bigUnit}>min</Text>
            </Row>
            <Text style={styles.meta}>
              Calidad {last.quality} ·{' '}
              {last.wakes == null ? 'despertares no medidos' : `${last.wakes} despertares`}
            </Text>
            <View
              style={styles.hypno}
              accessible
              accessibilityRole="image"
              accessibilityLabel="Hipnograma estimado de la última noche"
            >
              {nightSegments(last, 28).map((s, i) => (
                <View
                  key={i}
                  style={{
                    flex: 1,
                    height: s === 'awake' ? '24%' : s === 'light' ? '50%' : s === 'rem' ? '74%' : '100%',
                    backgroundColor: segmentColor[s],
                    borderRadius: 2,
                    opacity: 0.9,
                  }}
                />
              ))}
            </View>
          </>
        ) : (
          <View style={{ paddingVertical: 6 }}>
            <Text style={styles.emptyTitle}>Aún no hay noches registradas</Text>
            <Text style={styles.emptyBody}>
              Tu historial empieza vacío. Solo se guarda lo que registres desde Sueño.
            </Text>
            <Pressable onPress={() => router.push('/sleep')} hitSlop={8}>
              <Text style={styles.link}>Empezar esta noche</Text>
            </Pressable>
          </View>
        )}
      </Card>

      <Card>
        <Row style={{ justifyContent: 'space-between', marginBottom: 10 }}>
          <Eyebrow>ESTA SEMANA</Eyebrow>
          <Text style={styles.metaSmall}>
            {recent7 ? `${Math.min(100, Math.round((recent7 / 7) * 100))} % constancia` : 'Empieza esta noche'}
          </Text>
        </Row>
        <Row style={{ alignItems: 'baseline', gap: 7 }}>
          <Text style={styles.bigNum}>{streak}</Text>
          <Text style={styles.meta}>{streak === 1 ? 'noche seguida' : 'noches seguidas'}</Text>
        </Row>
        <Row style={{ alignItems: 'flex-end', height: 66, gap: 7, marginTop: 14 }}>
          {week.length ? (
            week.map((n) => {
              const pct = 34 + Math.round(((n.durMin - lo) / Math.max(1, hi - lo)) * 66);
              const d = new Date(n.date + 'T12:00:00');
              return (
                <View key={n.id} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                  <View style={{ width: '100%', height: 42, justifyContent: 'flex-end' }}>
                    <View style={{ height: `${pct}%`, backgroundColor: C.lilac, borderRadius: 4, opacity: 0.85 }} />
                  </View>
                  <Text style={styles.dayLabel}>{['D', 'L', 'M', 'X', 'J', 'V', 'S'][d.getDay()]}</Text>
                </View>
              );
            })
          ) : (
            <>
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <View key={i} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                  <View style={{ width: '100%', height: 6, backgroundColor: C.line2, borderRadius: 3 }} />
                  <Text style={styles.dayLabel}>{['D', 'L', 'M', 'X', 'J', 'V', 'S'][i]}</Text>
                </View>
              ))}
            </>
          )}
        </Row>
      </Card>

      <Card>
        <Eyebrow style={{ marginBottom: 4 }}>SONIDOS PARA DORMIR</Eyebrow>
        <Text style={[styles.meta, { marginBottom: 12 }]}>
          Siete paisajes sintetizados en el dispositivo. Sin descargas ni red.
        </Text>
        <Row style={{ gap: 8, flexWrap: 'wrap' }}>
          {[
            { id: 'brown' as const, label: 'Marrón', icon: 'moon' as const },
            { id: 'rain' as const, label: 'Lluvia', icon: 'drop' as const },
            { id: 'ocean' as const, label: 'Olas', icon: 'shell' as const },
            { id: 'fan' as const, label: 'Ventilador', icon: 'fan' as const },
          ].map((s) => (
            <Chip
              key={s.id}
              title={s.label}
              icon={s.icon}
              onPress={() => {
                audioEngine.play(s.id);
                toast.show('Sonido iniciado · ajusta el volumen en Sonidos');
                router.push('/sounds');
              }}
            />
          ))}
        </Row>
      </Card>

      <Row style={styles.privacy}>
        <Icon name="shield" size={15} color={C.faint} />
        <Text style={styles.privacyText}>
          Sin cuenta, sin anuncios, sin nube. Tus datos se quedan en el teléfono.
        </Text>
      </Row>

      <Sheet visible={settingsOpen} onClose={() => setSettingsOpen(false)} title="Ajustes" kicker="LIBRE SLEEP">
        <Eyebrow style={{ marginBottom: 8 }}>TU PERFIL</Eyebrow>
        <Row style={{ justifyContent: 'space-between', marginBottom: 16 }}>
          <Text numberOfLines={1} style={{ fontFamily: F.sansSemi, fontSize: 14, color: C.text, flex: 1 }}>
            {name || 'Sin nombre'}
          </Text>
          <Pressable
            onPress={() => {
              setSettingsOpen(false);
              setTimeout(() => openName(true), 260);
            }}
            accessibilityRole="button"
            hitSlop={8}
          >
            <Text style={styles.link}>Cambiar</Text>
          </Pressable>
        </Row>

        <View style={styles.hairline} />
        <SettingRow
          title="Movimiento reducido"
          subtitle="Quita animaciones decorativas"
          value={state.settings.reduceMotion}
          onChange={(v) => setSetting('reduceMotion', v)}
        />
        <SettingRow
          title="Pantalla encendida"
          subtitle="Solo durante el seguimiento"
          value={state.settings.keepAwake}
          onChange={(v) => setSetting('keepAwake', v)}
        />
        <SettingRow
          title="Resumen al terminar"
          subtitle="Muestra el resumen de la noche"
          value={state.settings.summary}
          onChange={(v) => setSetting('summary', v)}
        />

        <View style={styles.hairline} />
        <Btn
          title="Ver la guía otra vez"
          icon="sparkle"
          variant="secondary"
          style={{ marginTop: 12, marginBottom: 8 }}
          onPress={() => {
            setSettingsOpen(false);
            setTimeout(() => tour.start(), 360);
          }}
        />
        <Btn
          title={
            confirm === 'demo'
              ? '¿Reemplazar alarmas y noches? Pulsa otra vez'
              : 'Cargar datos de demostración'
          }
          variant="secondary"
          style={{ marginBottom: 8 }}
          onPress={() =>
            arm('demo', () => {
              void loadDemo().then(() => {
                setSettingsOpen(false);
                toast.show('Datos de demostración cargados');
              });
            })
          }
        />
        <Btn
          title={confirm === 'clear' ? '¿Borrar todo el historial? Pulsa otra vez' : 'Borrar historial'}
          variant="danger"
          style={{ marginBottom: 8 }}
          onPress={() =>
            arm('clear', () => {
              clearHistory();
              setSettingsOpen(false);
              toast.show('Historial borrado');
            })
          }
        />
        <Btn
          title="Exportar copia (JSON)"
          variant="ghost"
          onPress={() => {
            void Share.share({ message: exportAll(), title: 'Libre Sleep · copia' }).catch(() => undefined);
            toast.show('Copia preparada para compartir');
          }}
        />

        <Row style={{ gap: 8, marginTop: 14, alignItems: 'flex-start' }}>
          <Icon name="shield" size={14} color={C.faint} />
          <Text style={[styles.privacyText, { flex: 1 }]}>
            Libre Sleep 1.1.0 · sin cuenta, sin nube, sin anuncios. Las fases son estimadas y no son
            diagnóstico médico.
          </Text>
        </Row>
      </Sheet>
    </Screen>
  );
}

function SettingRow({
  title,
  subtitle,
  value,
  onChange,
}: {
  title: string;
  subtitle: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <Row style={{ justifyContent: 'space-between', gap: 12, paddingVertical: 10 }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text numberOfLines={1} style={{ fontFamily: F.sansSemi, fontSize: 14, color: C.text }}>
          {title}
        </Text>
        <Text numberOfLines={2} style={{ fontFamily: F.sans, fontSize: 11.5, color: C.faint, marginTop: 2 }}>
          {subtitle}
        </Text>
      </View>
      <Toggle value={value} onChange={onChange} label={title} />
    </Row>
  );
}

const styles = StyleSheet.create({
  top: { justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 18 },
  greet: { fontFamily: F.serif, fontSize: 25, lineHeight: 28, color: C.text, letterSpacing: -0.4 },
  greetName: { fontFamily: F.serifItalic, fontSize: 25, lineHeight: 29, color: C.champagne, letterSpacing: -0.4 },
  date: { marginTop: 3, fontFamily: F.sansMedium, fontSize: 11.5, color: C.muted },
  pill: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(232,213,171,0.35)',
    backgroundColor: 'rgba(232,213,171,0.08)',
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  pillOff: { borderColor: C.line2, backgroundColor: 'transparent' },
  pillText: { fontFamily: F.sansBold, fontSize: 9, letterSpacing: 1, color: C.champagne },
  heroTime: { fontFamily: F.serif, fontSize: 60, lineHeight: 64, color: C.text, letterSpacing: -2 },
  heroMer: { fontFamily: F.sansBold, fontSize: 15, color: C.champagne, marginBottom: 11 },
  countdown: { fontFamily: F.sansMedium, fontSize: 13, color: C.muted, marginTop: 2 },
  hairline: { height: 1, backgroundColor: C.line, marginVertical: 14 },
  heroMeta: { fontFamily: F.sans, fontSize: 12.5, color: C.muted, lineHeight: 18 },
  link: { marginTop: 8, fontFamily: F.sansBold, fontSize: 12.5, color: C.champagne },
  meta: { fontFamily: F.sans, fontSize: 12.5, color: C.muted },
  metaSmall: { fontFamily: F.sansSemi, fontSize: 11.5, color: C.faint },
  bigNum: { fontFamily: F.serif, fontSize: 34, lineHeight: 38, color: C.text, letterSpacing: -0.8 },
  bigUnit: { fontFamily: F.sans, fontSize: 12, color: C.faint },
  hypno: { flexDirection: 'row', alignItems: 'flex-end', height: 46, gap: 2, marginTop: 14 },
  dayLabel: { fontFamily: F.sansSemi, fontSize: 9.5, color: C.faint },
  emptyTitle: { fontFamily: F.sansSemi, fontSize: 14, color: C.text },
  emptyBody: { fontFamily: F.sans, fontSize: 12.5, color: C.muted, lineHeight: 18, marginTop: 4 },
  privacy: { gap: 8, paddingHorizontal: 4, marginTop: 2, alignItems: 'flex-start' },
  privacyText: { fontFamily: F.sans, fontSize: 11, lineHeight: 16, color: C.faint },
  orbitA: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 1,
    borderColor: 'rgba(179,169,255,0.14)',
    right: -60,
    top: -74,
  },
  orbitB: {
    position: 'absolute',
    width: 126,
    height: 126,
    borderRadius: 63,
    borderWidth: 1,
    borderColor: 'rgba(232,213,171,0.10)',
    right: -28,
    top: -42,
  },
});
