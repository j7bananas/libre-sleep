import Svg, { Circle, Path } from 'react-native-svg';
import type { ColorValue } from 'react-native';
import { C } from './theme';

export type IconName =
  | 'moon'
  | 'bed'
  | 'bell'
  | 'wave'
  | 'chart'
  | 'gear'
  | 'play'
  | 'pause'
  | 'plus'
  | 'close'
  | 'chevron'
  | 'down'
  | 'check'
  | 'trash'
  | 'edit'
  | 'drop'
  | 'shell'
  | 'wind'
  | 'fan'
  | 'stream'
  | 'sparkle'
  | 'clock'
  | 'volume'
  | 'shield'
  | 'info';

type Props = {
  name: IconName;
  size?: number;
  color?: ColorValue;
  strokeWidth?: number;
};

const STROKE: Partial<Record<IconName, string>> = {
  moon: 'M19 14.6A8 8 0 0 1 9.4 5a8 8 0 1 0 9.6 9.6Z',
  bed: 'M3 19v-6a2 2 0 0 1 2-2h8v6M3 19h18m0 0v-4a2 2 0 0 0-2-2h-4M7 11V8a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3',
  bell: 'M18 15v-4a6 6 0 1 0-12 0v4l-2 2h16l-2-2Zm-4 4a2 2 0 0 1-4 0',
  wave: 'M3 12h2.2l1.8-5 3 10 2.4-7 1.8 4H21',
  chart: 'M4 19V5m0 14h16M8 16v-5m4 5V7m4 9v-3',
  plus: 'M12 5v14M5 12h14',
  close: 'm6 6 12 12M18 6 6 18',
  chevron: 'm9 6 6 6-6 6',
  down: 'm6 9 6 6 6-6',
  check: 'm5 13 4 4L19 7',
  trash: 'M4 7h16M9 7V5h6v2m-8 0 1 13h8l1-13M10 11v5m4-5v5',
  edit: 'M4 20h4L19 9a2 2 0 0 0-3-3L5 17v3Zm10-13 3 3',
  drop: 'M12 3.5c3.2 3.6 5.5 6.6 5.5 9.4a5.5 5.5 0 0 1-11 0c0-2.8 2.3-5.8 5.5-9.4Z',
  shell: 'M4 15c2-2 4-2 6 0s4 2 6 0 4-2 4 0M4 10.5c2-2 4-2 6 0s4 2 6 0 4-2 4 0',
  wind: 'M3 8h11a3 3 0 1 0-3-3M3 12h15a2.5 2.5 0 1 1-2.5 2.5M3 16h8a2 2 0 1 1-2 2',
  fan: 'M12 10c0-4-2-6-4-5s-1 5 4 5ZM14 12c4 0 6-2 5-4s-5-1-5 4ZM12 14c0 4 2 6 4 5s1-5-4-5ZM10 12c-4 0-6 2-5 4s5 1 5-4Z',
  stream: 'M4 7c2-1.5 4-1.5 6 0s4 1.5 6 0M4 12c2-1.5 4-1.5 6 0s4 1.5 6 0M4 17c2-1.5 4-1.5 6 0s4 1.5 6 0',
  sparkle: 'M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3ZM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z',
  clock: 'M12 7v5l3 2',
  volume: 'M4 10v4h3l4 3V7l-4 3H4Zm11.5-1.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12',
  shield: 'M12 3 5 6v5c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z',
  info: 'M12 11v5M12 8h.01',
  pause: 'M9 6v12M15 6v12',
};

export function Icon({ name, size = 20, color = C.text, strokeWidth = 1.6 }: Props) {
  if (name === 'play') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M8 5.5v13l10-6.5-10-6.5Z" fill={color} />
      </Svg>
    );
  }
  if (name === 'gear') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx={12} cy={12} r={3} stroke={color} strokeWidth={strokeWidth} />
        <Path
          d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.08a1.7 1.7 0 0 0-1.1-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.08A1.7 1.7 0 0 0 4.6 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.08A1.7 1.7 0 0 0 15.1 4.6a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9v.08a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.08A1.7 1.7 0 0 0 19.4 15Z"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {name === 'fan' ? <Circle cx={12} cy={12} r={2} stroke={color} strokeWidth={strokeWidth} /> : null}
      {name === 'clock' ? <Circle cx={12} cy={12} r={8} stroke={color} strokeWidth={strokeWidth} /> : null}
      <Path
        d={STROKE[name] ?? ''}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
