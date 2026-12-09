import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen, Card, Row, Eyebrow, Btn, Chip, DayChip, Field, Seg, Sheet, Toggle, useToast } from '@/ui';
import { Icon } from '@/icons';
import { useStore } from '@/store';
import { C, F } from '@/theme';
import { DAY_LETTERS, DAY_NAMES, daysText, from12, pad, to12 } from '@/date';
import type { Alarm } from '@/types';

type Draft = {
  id?: string;
  time: string;
  label: string;
  days: number[];
  snooze: number;
  enabled: boolean;
};

const newDraft = (): Draft => ({
  time: '07:30',
  label: '',
  days: [1, 2, 3, 4, 5],
  snooze: 9,
  enabled: true,
});

export default function AlarmsScreen() {
  const toast = useToast();
  const { state, saveAlarm, deleteAlarm, toggleAlarm } = useStore();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(newDraft);
  const [armed, setArmed] = useState(false);

  const sorted = [...state.alarms].sort((a, b) => a.time.localeCompare(b.time));
  const active = state.alarms.filter((a) => a.enabled).length;

  const close = () => {
    setOpen(false);
    setArmed(false);
  };

  const startNew = () => {
    setEditing(null);
    setDraft(newDraft());
    setOpen(true);
  };

  const startEdit = (alarm: Alarm) => {
    setEditing(alarm.id);
    setDraft({
      id: alarm.id,
      time: alarm.time,
      label: alarm.label,
      days: [...alarm.days],
      snooze: alarm.snooze,
      enabled: alarm.enabled,
    });
    setOpen(true);
  };

  const setTime = (h12: number, minute: number, mer: 'AM' | 'PM') =>
    setDraft((d) => ({ ...d, time: from12(h12, minute, mer) }));

  const onSave = async () => {
    if (!draft.days.length) {
      toast.show('Selecciona al menos un día');
      return;
    }
    const result = await saveAlarm({
      id: draft.id,
      time: draft.time,
      label: draft.label.trim().slice(0, 28) || 'Alarma',
      days: [...draft.days].sort((a, b) => a - b),
      snooze: draft.snooze,
      enabled: draft.enabled,
    });
    close();
    if (result.warning) toast.show(result.warning);
    else toast.show(`Alarma ${to12(draft.time).full} guardada`);
  };

  const onDelete = async () => {
    if (!armed) {
      setArmed(true);
      setTimeout(() => setArmed(false), 5000);
      return;
    }
    if (draft.id) {
      await deleteAlarm(draft.id);
      close();
      toast.show('Alarma eliminada');
    }
  };

  const onToggle = async (alarm: Alarm) => {
    const result = await toggleAlarm(alarm.id);
    if (result.warning) toast.show(result.warning);
    else toast.show(alarm.enabled ? `Alarma ${to12(alarm.time).full} desactivada` : `Alarma ${to12(alarm.time).full} activada`);
  };

  const t = to12(draft.time);

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between', marginBottom: 16 }}>
        <View style={{ flex: 1 }}>
          <Eyebrow>DESPERTAR</Eyebrow>
          <Text style={styles.title}>Alarmas</Text>
          <Text style={styles.subtitle}>
            {state.alarms.length ? `${active} activas · notificaciones del sistema` : 'Sin alarmas todavía'}
          </Text>
        </View>
        <Btn title="Nueva" icon="plus" small onPress={startNew} />
      </Row>

      {sorted.length === 0 ? (
        <Card style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <Icon name="bell" size={26} color={C.champagne} />
          </View>
          <Text style={styles.emptyTitle}>Sin alarmas todavía</Text>
          <Text style={styles.emptyBody}>
            Crea la primera y verás su cuenta atrás en la portada. Se programa en el sistema, sin
            internet.
          </Text>
          <Btn title="Crear alarma" icon="plus" onPress={startNew} style={{ marginTop: 16 }} />
        </Card>
      ) : (
        sorted.map((alarm) => {
          const time = to12(alarm.time);
          return (
            <Card key={alarm.id} style={[styles.alarm, !alarm.enabled && { opacity: 0.55 }]}>
              <Pressable
                onPress={() => startEdit(alarm)}
                accessibilityRole="button"
                accessibilityLabel={`Editar alarma ${time.full}`}
                style={styles.alarmPress}
              >
                <View style={styles.alarmTimeCol}>
                  <Row style={{ alignItems: 'flex-end', gap: 5 }}>
                    <Text style={styles.alarmTime}>
                      {time.h12}:{pad(time.minute)}
                    </Text>
                    <Text style={styles.alarmMer}>{time.mer}</Text>
                  </Row>
                  <Text numberOfLines={1} style={styles.alarmLabel}>
                    {alarm.label || 'Alarma'}
                  </Text>
                  <Text numberOfLines={1} style={styles.alarmDays}>
                    {daysText(alarm.days)} · {alarm.snooze ? `posponer ${alarm.snooze} min` : 'sin posposición'}
                  </Text>
                </View>
              </Pressable>
              <Toggle
                value={alarm.enabled}
                onChange={() => void onToggle(alarm)}
                label={`Activar alarma ${time.full}`}
              />
            </Card>
          );
        })
      )}

      <Row style={styles.info}>
        <Icon name="info" size={15} color={C.faint} />
        <Text style={styles.infoText}>
          Las alarmas se programan como notificaciones locales. Android puede retrasarlas unos
          minutos con el ahorro de energía extremo.
        </Text>
      </Row>

      <Sheet
        visible={open}
        onClose={close}
        title={editing ? 'Editar alarma' : 'Nueva alarma'}
        kicker="ALARMA"
        footer={
          <Row style={{ gap: 10 }}>
            <Btn title={editing ? 'Guardar cambios' : 'Crear alarma'} icon="check" onPress={() => void onSave()} style={{ flex: 1 }} />
            {editing ? (
              <Btn
                title={armed ? '¿Seguro?' : 'Eliminar'}
                variant="danger"
                onPress={() => void onDelete()}
                style={{ minWidth: 104 }}
              />
            ) : null}
          </Row>
        }
      >
        <Eyebrow style={{ marginBottom: 6 }}>HORA · 12 HORAS</Eyebrow>
        <View style={styles.timeCard}>
          <Stepper
            value={t.h12}
            label="Hora"
            onChange={(dir) => {
              const nextHour = ((t.h12 - 1 + dir + 12) % 12) + 1;
              setTime(nextHour, t.minute, t.mer);
            }}
          />
          <Text style={styles.colon}>:</Text>
          <Stepper
            value={t.minute}
            label="Minutos"
            format={(v) => pad(v)}
            onChange={(dir) => {
              const nextMinute = (t.minute + dir + 60) % 60;
              setTime(t.h12, nextMinute, t.mer);
            }}
          />
        </View>
        <View style={{ marginTop: 12 }}>
          <Seg
            options={[
              { value: 'AM', label: 'AM' },
              { value: 'PM', label: 'PM' },
            ]}
            value={t.mer}
            onChange={(mer) => setTime(t.h12, t.minute, mer)}
          />
        </View>

        <Field
          label="ETIQUETA"
          value={draft.label}
          onChangeText={(label) => setDraft((d) => ({ ...d, label }))}
          placeholder="Trabajo, entreno, medicación…"
          maxLength={28}
          style={{ marginTop: 16 }}
        />

        <Eyebrow style={{ marginTop: 16, marginBottom: 8 }}>DÍAS</Eyebrow>
        <Row style={{ flexWrap: 'wrap', gap: 8 }}>
          {DAY_LETTERS.map((letter, day) => (
            <DayChip
              key={letter}
              letter={letter}
              label={DAY_NAMES[day]}
              selected={draft.days.includes(day)}
              onPress={() =>
                setDraft((d) => ({
                  ...d,
                  days: d.days.includes(day) ? d.days.filter((x) => x !== day) : [...d.days, day],
                }))
              }
            />
          ))}
        </Row>
        <Row style={{ gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          <Pressable onPress={() => setDraft((d) => ({ ...d, days: [1, 2, 3, 4, 5] }))}>
            <Text style={styles.quickLink}>Lun–Vie</Text>
          </Pressable>
          <Text style={styles.quickDot}>·</Text>
          <Pressable onPress={() => setDraft((d) => ({ ...d, days: [0, 6] }))}>
            <Text style={styles.quickLink}>Fin de semana</Text>
          </Pressable>
          <Text style={styles.quickDot}>·</Text>
          <Pressable onPress={() => setDraft((d) => ({ ...d, days: [0, 1, 2, 3, 4, 5, 6] }))}>
            <Text style={styles.quickLink}>Todos</Text>
          </Pressable>
        </Row>

        <Eyebrow style={{ marginTop: 16, marginBottom: 8 }}>POSPOSICIÓN</Eyebrow>
        <Row style={{ gap: 8, flexWrap: 'wrap' }}>
          {[0, 5, 9, 10].map((snooze) => (
            <Chip
              key={snooze}
              title={snooze ? `${snooze} min` : 'Sin posposición'}
              selected={draft.snooze === snooze}
              onPress={() => setDraft((d) => ({ ...d, snooze }))}
            />
          ))}
        </Row>

        <Row style={{ justifyContent: 'space-between', marginTop: 18, gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.toggleTitle}>Alarma activa</Text>
            <Text style={styles.toggleSub}>Puedes desactivarla cuando quieras</Text>
          </View>
          <Toggle
            value={draft.enabled}
            onChange={(enabled) => setDraft((d) => ({ ...d, enabled }))}
            label="Alarma activa"
          />
        </Row>

        <Text style={styles.fineprint}>
          Usa notificaciones locales del sistema. La primera vez Android pedirá permiso. No requiere
          internet ni cuenta.
        </Text>
      </Sheet>
    </Screen>
  );
}

function Stepper({
  value,
  onChange,
  label,
  format = (v: number) => String(v),
}: {
  value: number;
  onChange: (direction: number) => void;
  label: string;
  format?: (value: number) => string;
}) {
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const callback = useRef(onChange);
  useEffect(() => {
    callback.current = onChange;
  }, [onChange]);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);

  const start = (direction: number) => {
    stop();
    callback.current(direction);
    timer.current = setInterval(() => callback.current(direction), 130);
  };

  return (
    <View style={styles.stepper}>
      <Pressable
        onPressIn={() => start(-1)}
        onPressOut={stop}
        accessibilityRole="button"
        accessibilityLabel={`Bajar ${label}`}
        style={styles.stepBtn}
      >
        <Text style={styles.stepSymbol}>−</Text>
      </Pressable>
      <Text style={styles.stepValue}>{format(value)}</Text>
      <Pressable
        onPressIn={() => start(1)}
        onPressOut={stop}
        accessibilityRole="button"
        accessibilityLabel={`Subir ${label}`}
        style={styles.stepBtn}
      >
        <Text style={styles.stepSymbol}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: F.serif, fontSize: 34, lineHeight: 38, color: C.text, letterSpacing: -0.8, marginTop: 2 },
  subtitle: { fontFamily: F.sans, fontSize: 12, color: C.muted, marginTop: 3 },
  alarm: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14 },
  alarmPress: { flex: 1, minWidth: 0 },
  alarmTimeCol: { minWidth: 0 },
  alarmTime: { fontFamily: F.serif, fontSize: 37, lineHeight: 40, color: C.text, letterSpacing: -1 },
  alarmMer: { fontFamily: F.sansBold, fontSize: 12.5, color: C.champagne, marginBottom: 6 },
  alarmLabel: { fontFamily: F.sansSemi, fontSize: 13.5, color: C.text, marginTop: 2 },
  alarmDays: { fontFamily: F.sans, fontSize: 11.5, color: C.muted, marginTop: 2 },
  emptyCard: { alignItems: 'center', paddingVertical: 28 },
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
  emptyTitle: { fontFamily: F.serif, fontSize: 23, color: C.text },
  emptyBody: {
    fontFamily: F.sans,
    fontSize: 12.5,
    lineHeight: 19,
    color: C.muted,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 12,
  },
  info: { gap: 8, alignItems: 'flex-start', paddingHorizontal: 4 },
  infoText: { flex: 1, fontFamily: F.sans, fontSize: 11, lineHeight: 16, color: C.faint },
  timeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(238,233,221,0.03)',
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 18,
    paddingHorizontal: 10,
    paddingVertical: 12,
  },
  colon: { fontFamily: F.serif, fontSize: 32, color: C.faint, marginBottom: 2 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, justifyContent: 'center' },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: C.line2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(238,233,221,0.04)',
  },
  stepSymbol: { fontFamily: F.sansMedium, fontSize: 20, color: C.text, marginTop: -2 },
  stepValue: { fontFamily: F.serif, fontSize: 34, color: C.text, minWidth: 44, textAlign: 'center' },
  quickLink: { fontFamily: F.sansSemi, fontSize: 11.5, color: C.champagne },
  quickDot: { fontFamily: F.sans, fontSize: 11.5, color: C.faint },
  toggleTitle: { fontFamily: F.sansSemi, fontSize: 14, color: C.text },
  toggleSub: { fontFamily: F.sans, fontSize: 11.5, color: C.faint, marginTop: 2 },
  fineprint: { marginTop: 18, fontFamily: F.sans, fontSize: 10.5, lineHeight: 15, color: C.faint },
});
