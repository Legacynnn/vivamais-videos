import type { CSSProperties } from 'react';

type Shape = readonly (readonly ['path', string] | readonly ['circle', number, number, number] | readonly ['rect', number, number, number, number, number])[];

const ICONS = {
  chevronLeft: [['path', 'm15 18-6-6 6-6']],
  chevronRight: [['path', 'm9 18 6-6-6-6']],
  chevronDown: [['path', 'm6 9 6 6 6-6']],
  plus: [['path', 'M5 12h14'], ['path', 'M12 5v14']],
  x: [['path', 'M18 6 6 18'], ['path', 'm6 6 12 12']],
  mic: [['path', 'M12 19v3'], ['path', 'M19 10v2a7 7 0 0 1-14 0v-2'], ['rect', 9, 2, 6, 13, 3]],
  arrowUp: [['path', 'm5 12 7-7 7 7'], ['path', 'M12 19V5']],
  arrowUpRight: [['path', 'M7 7h10v10'], ['path', 'M7 17 17 7']],
  info: [['circle', 12, 12, 10], ['path', 'M12 16v-4'], ['path', 'M12 8h.01']],
  heartPulse: [['path', 'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z'], ['path', 'M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27']],
  fileText: [['path', 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z'], ['path', 'M14 2v4a2 2 0 0 0 2 2h4'], ['path', 'M10 9H8'], ['path', 'M16 13H8'], ['path', 'M16 17H8']],
  pill: [['path', 'm10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z'], ['path', 'm8.5 8.5 7 7']],
  calendar: [['path', 'M8 2v4'], ['path', 'M16 2v4'], ['rect', 3, 4, 18, 18, 2], ['path', 'M3 10h18']],
  calendarCheck: [['path', 'M8 2v4'], ['path', 'M16 2v4'], ['rect', 3, 4, 18, 18, 2], ['path', 'M3 10h18'], ['path', 'm9 16 2 2 4-4']],
  externalLink: [['path', 'M15 3h6v6'], ['path', 'M10 14 21 3'], ['path', 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6']],
  camera: [['path', 'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z'], ['circle', 12, 13, 3]],
  image: [['rect', 3, 3, 18, 18, 2], ['circle', 9, 9, 2], ['path', 'm21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21']],
  video: [['path', 'm16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5'], ['rect', 2, 6, 14, 12, 2]],
  check: [['path', 'M20 6 9 17l-5-5']],
  activity: [['path', 'M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2']],
  utensils: [['path', 'M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2'], ['path', 'M7 2v20'], ['path', 'M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7']],
  footprints: [['path', 'M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z'], ['path', 'M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z'], ['path', 'M16 17h4'], ['path', 'M4 13h4']],
  bell: [['path', 'M10.268 21a2 2 0 0 0 3.464 0'], ['path', 'M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326']],
  messageQuote: [['path', 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'], ['path', 'M8 12a2 2 0 0 0 2-2V8H8'], ['path', 'M14 12a2 2 0 0 0 2-2V8h-2']],
  stethoscope: [['path', 'M11 2v2'], ['path', 'M5 2v2'], ['path', 'M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1'], ['path', 'M8 15a6 6 0 0 0 12 0v-3'], ['circle', 20, 10, 2]],
  clipboardList: [['rect', 8, 2, 8, 4, 1], ['path', 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2'], ['path', 'M12 11h4'], ['path', 'M12 16h4'], ['path', 'M8 11h.01'], ['path', 'M8 16h.01']],
} as const satisfies Record<string, Shape>;

export type LucideName = keyof typeof ICONS;

export function Lucide({ name, size = 20, color = 'currentColor', strokeWidth = 2, fill = 'none', style }: { name: LucideName; size?: number; color?: string; strokeWidth?: number; fill?: string; style?: CSSProperties }) {
  const shape: Shape = ICONS[name];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, display: 'block', ...style }}>
      {shape.map((part, i) =>
        part[0] === 'path' ? <path key={i} d={part[1]} /> : part[0] === 'circle' ? <circle key={i} cx={part[1]} cy={part[2]} r={part[3]} /> : <rect key={i} x={part[1]} y={part[2]} width={part[3]} height={part[4]} rx={part[5]} />,
      )}
    </svg>
  );
}
