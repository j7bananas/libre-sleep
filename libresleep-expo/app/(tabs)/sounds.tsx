import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { Screen, Card, Row, Eyebrow, Btn, Chip, useToast } from '@/ui';
import { Icon } from '@/icons';
import { audioEngine, SOUNDS, useAudio, type SoundId } from '@/audio';
import { useStore } from '@/store';
import { C, F } from '@/theme';
import { pad } from '@/date';

export default function SoundsScreen() {
  const toast = useToast();
  const { state, setVolume } = useStore();
  const audio = useAudio();
  const vol = state.sounds.vol;

  useEffect(() => {
    audioEngine.setVolume(vol);
  }, [vol]);

  const playing = audio.playing;

  const toggle = (id: SoundId, name: string) => {
    if (playing.includes(id)) {
      audioEngine.stop(id);
      toast.show(`${name} en pausa`);
    } else {
      audioEngine.play(id);
      toast.show(`${name} reproduciendo`);
    }
  };

  const setTimer = (minutes: number) => {
    if (!playing.length) {
      toast.show('Reproduce un sonido para usar el temporizador');
      return;
    }
    audioEngine.startTimer(minutes);
    toast.show(minutes ? `Se detendrá en ${minutes} min` : 'Sin límite de tiempo');
  };

  return (
    <Screen>
      <View style={{ marginBottom: 16 }}>
        <Eyebrow>DORMIR MEJOR</Eyebrow>
        <Text style={styles.title}>Sonidos</Text>
        <Text style={styles.subtitle}>Siete paisajes sintetizados en el dispositivo. Sin red.</Text>
      </View>

      <View style={{ gap: 10, marginBottom: 14 }}>
        {SOUNDS.map((sound) => {
          const on = playing.includes(sound.id);
          return (
            <Pressable
              key={sound.id}
              onPress={() => toggle(sound.id, sound.name)}
              accessibilityRole="button"
              accessibilityLabel={`${on ? 'Pausar' : 'Reproducir'} ${sound.name}`}
              accessibilityState={{ selected: on }}
              style={({ pressed }) => [
                styles.sound,
                on && styles.soundOn,
                pressed && { opacity: 0.88 },
              ]}
            >
              <View style={[styles.playBtn, on && styles.playBtnOn]}>
                <Icon name={on ? 'pause' : 'play'} size={on ? 17 : 19} color={on ? C.ink : C.champagne} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text numberOfLines={1} style={styles.soundName}>
                  {sound.name}
                </Text>
                <Text numberOfLines={1} style={styles.soundDesc}>
                  {sound.desc}
                </Text>
                <Meter active={on} />
              </View>
              <Icon name={sound.icon} size={21} color={on ? C.champagne : C.faint} strokeWidth={1.5} />
            </Pressable>
          );
        })}
      </View>

      <Card>
        <Row style={{ justifyContent: 'space-between', marginBottom: 4 }}>
          <Eyebrow>VOLUMEN</Eyebrow>
          <Text style={styles.volValue}>{vol} %</Text>
        </Row>
        <Slider
          style={{ width: '100%', height: 40 }}
          minimumValue={0}
          maximumValue={100}
          step={5}
          value={vol}
          onValueChange={(value) => {
            setVolume(value);
            audioEngine.setVolume(value);
          }}
          minimumTrackTintColor={C.champagne}
          maximumTrackTintColor={C.line2}
          thumbTintColor={C.champagne}
          accessibilityLabel="Volumen de los sonidos"
        />
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={styles.caption}>Silencio</Text>
          <Text style={styles.caption}>Máximo</Text>
        </Row>
      </Card>

      <Card>
        <Row style={{ justifyContent: 'space-between', marginBottom: 10 }}>
          <Eyebrow>TEMPORIZADOR</Eyebrow>
          {audio.remaining > 0 ? (
            <View style={styles.badge}>
              <Icon name="clock" size={12} color={C.champagne} />
              <Text style={styles.badgeText}>
                {Math.floor(audio.remaining / 60)}:{pad(audio.remaining % 60)}
              </Text>
            </View>
          ) : null}
        </Row>
        <Row style={{ gap: 8, flexWrap: 'wrap' }}>
          {[15, 30, 60, 0].map((minutes) => (
            <Chip
              key={minutes}
              title={minutes ? `${minutes} min` : 'Sin límite'}
              selected={minutes === 0 ? audio.total === 0 : audio.total === minutes * 60}
              onPress={() => setTimer(minutes)}
            />
          ))}
        </Row>
        <Text style={styles.caption}>
          {audio.remaining > 0
            ? `Se detendrá en ${Math.ceil(audio.remaining / 60)} min con fundido final.`
            : playing.length
              ? 'Selecciona un tiempo para detener los sonidos automáticamente.'
              : 'Reproduce un sonido para activar el temporizador.'}
        </Text>
      </Card>

      <Btn
        title="Detener todo"
        variant="secondary"
        icon="close"
        onPress={() => {
          if (!playing.length && audio.remaining === 0) {
            toast.show('No hay sonidos reproduciéndose');
            return;
          }
          audioEngine.stopAll();
          toast.show('Todo detenido');
        }}
      />

      <Row style={styles.info}>
        <Icon name="info" size={15} color={C.faint} />
        <Text style={styles.infoText}>
          Puedes mezclar varios sonidos y seguir con la pantalla apagada. Todo se sintetiza localmente:
          no se descarga ni se transmite nada.
        </Text>
      </Row>
    </Screen>
  );
}

function Meter({ active }: { active: boolean }) {
  const anim = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (!active) {
      anim.stopAnimation();
      anim.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 640, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 640, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, anim]);

  const ranges = [
    [0.25, 0.95], [0.55, 1], [0.35, 0.8], [0.7, 1], [0.3, 0.7], [0.6, 0.95], [0.2, 0.85],
    [0.5, 1], [0.35, 0.75], [0.65, 0.95], [0.25, 0.8], [0.6, 1], [0.4, 0.9], [0.3, 0.7],
  ];

  return (
    <Row style={{ height: 16, gap: 2, marginTop: 6, alignItems: 'flex-end' }} >
      {ranges.map(([min, max], i) => (
        <Animated.View
          key={i}
          style={{
            flex: 1,
            height: 16,
            borderRadius: 1,
            backgroundColor: active ? C.champagne : C.line2,
            opacity: active ? 0.75 : 0.5,
            transform: [
              {
                scaleY: active
                  ? anim.interpolate({ inputRange: [0, 1], outputRange: [min, max] })
                  : min,
              },
            ],
          }}
        />
      ))}
    </Row>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: F.serif, fontSize: 34, lineHeight: 38, color: C.text, letterSpacing: -0.8, marginTop: 2 },
  subtitle: { fontFamily: F.sans, fontSize: 12, color: C.muted, marginTop: 3 },
  sound: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 18,
    padding: 12,
  },
  soundOn: { borderColor: 'rgba(232,213,171,0.38)', backgroundColor: C.panel2 },
  playBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(232,213,171,0.35)',
    backgroundColor: 'rgba(232,213,171,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtnOn: { backgroundColor: C.champagne, borderColor: C.champagne },
  soundName: { fontFamily: F.sansSemi, fontSize: 14, color: C.text },
  soundDesc: { fontFamily: F.sans, fontSize: 11.5, color: C.muted, marginTop: 1 },
  volValue: { fontFamily: F.serif, fontSize: 19, color: C.champagne },
  caption: { fontFamily: F.sans, fontSize: 11, color: C.faint, lineHeight: 16, marginTop: 4 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(232,213,171,0.32)',
    backgroundColor: 'rgba(232,213,171,0.08)',
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  badgeText: { fontFamily: F.sansBold, fontSize: 11, color: C.champagne },
  info: { gap: 8, alignItems: 'flex-start', marginTop: 14, paddingHorizontal: 4 },
  infoText: { flex: 1, fontFamily: F.sans, fontSize: 11, lineHeight: 16, color: C.faint },
});
