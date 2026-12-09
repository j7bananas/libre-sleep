/** Date, clock and sleep-schedule helpers. All UI times are 12-hour. */
export const pad = (n: number) => String(n).padStart(2, '0');

export const todayISO = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const shortDate = (iso: string) => {
  const d = new Date(iso + 'T12:00:00');
  return d
    .toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
    .replace(/\./g, '');
};

export const longDate = (date = new Date()) => {
  const text = date
    .toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })
    .replace(/\./g, '')
    .replace(/,\s*/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const clock12 = (date = new Date()) => {
  const h = date.getHours();
  return `${h % 12 || 12}:${pad(date.getMinutes())} ${h >= 12 ? 'PM' : 'AM'}`;
};

export type Time12 = { h12: number; minute: number; mer: 'AM' | 'PM'; full: string };

export const to12 = (time: string): Time12 => {
  const [h, m] = String(time).split(':').map(Number);
  return {
    h12: h % 12 || 12,
    minute: m,
    mer: h >= 12 ? 'PM' : 'AM',
    full: `${h % 12 || 12}:${pad(m)} ${h >= 12 ? 'PM' : 'AM'}`,
  };
};

export const from12 = (h12: number, minute: number, mer: 'AM' | 'PM') => {
  let h = h12 % 12;
  if (mer === 'PM') h += 12;
  return `${pad(h)}:${pad(minute)}`;
};

export const greetingText = (date = new Date()) => {
  const h = date.getHours();
  if (h >= 5 && h < 12) return 'Buenos días';
  if (h >= 12 && h < 20) return 'Buenas tardes';
  return 'Buenas noches';
};

export const DAY_NAMES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
export const DAY_LETTERS = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

export const daysText = (days: number[]) => {
  const d = [...new Set(days)].sort((a, b) => a - b);
  if (!d.length) return 'Sin días';
  if (d.length === 7) return 'Todos los días';
  if (d.join() === '0,6') return 'Fin de semana';
  if (d.join() === '1,2,3,4,5') return 'Lun–Vie';
  if (d.length <= 3) return d.map((x) => DAY_NAMES[x]).join(' · ');
  return d.map((x) => DAY_NAMES[x][0]).join(' ');
};

export const nextOccurrence = (time: string, days: number[]) => {
  if (!days.length) return null;
  const now = new Date();
  for (let i = 0; i < 8; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    if (!days.includes(d.getDay())) continue;
    const [h, m] = time.split(':').map(Number);
    d.setHours(h, m, 0, 0);
    if (d.getTime() > now.getTime()) return d;
  }
  return null;
};

export const humanCountdown = (ms: number) => {
  const mins = Math.max(0, Math.round(ms / 60000));
  if (mins <= 0) return 'ahora mismo';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h <= 0) return `en ${m} min`;
  return `en ${h} h ${pad(m)} min`;
};

export const durationText = (mins: number) => `${Math.floor(mins / 60)} h ${pad(mins % 60)}`;

export const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
