import type { CSSProperties } from 'react';

type Shape = readonly (readonly ['path', string] | readonly ['circle', number, number, number] | readonly ['rect', number, number, number, number, number])[];

const ICONS = {
  flask: [['path', 'M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2'], ['path', 'M6.453 15h11.094'], ['path', 'M8.5 2h7']],
  fileClock: [['path', 'M16 22h2a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3'], ['path', 'M14 2v4a2 2 0 0 0 2 2h4'], ['circle', 8, 16, 6], ['path', 'M9.5 17.5 8 16.25V14']],
  share: [['circle', 18, 5, 3], ['circle', 6, 12, 3], ['circle', 18, 19, 3], ['path', 'm8.59 13.51 6.83 3.98'], ['path', 'm15.41 6.51-6.82 3.98']],
  rotateCcw: [['path', 'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8'], ['path', 'M3 3v5h5']],
  refresh: [['path', 'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8'], ['path', 'M21 3v5h-5'], ['path', 'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16'], ['path', 'M8 16H3v5']],
  calendarPlus: [['path', 'M8 2v4'], ['path', 'M16 2v4'], ['path', 'M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8'], ['path', 'M3 10h18'], ['path', 'M16 19h6'], ['path', 'M19 16v6']],
  search: [['circle', 11, 11, 8], ['path', 'm21 21-4.3-4.3']],
  arrowRight: [['path', 'M5 12h14'], ['path', 'm12 5 7 7-7 7']],
  siren: [['path', 'M7 18v-6a5 5 0 1 1 10 0v6'], ['path', 'M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z'], ['path', 'M21 12h1'], ['path', 'M18.5 4.5 18 5'], ['path', 'M2 12h1'], ['path', 'M12 2v1'], ['path', 'm4.929 4.929.707.707'], ['path', 'M12 12v6']],
  folderOpen: [['path', 'm6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2']],
  minus: [['path', 'M5 12h14']],
  plus: [['path', 'M5 12h14'], ['path', 'M12 5v14']],
  x: [['path', 'M18 6 6 18'], ['path', 'm6 6 12 12']],
  messageSquare: [['path', 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z']],
  star: [['path', 'M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z']],
  shield: [['path', 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z'], ['path', 'm9 12 2 2 4-4']],
  building: [['path', 'M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z'], ['path', 'M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2'], ['path', 'M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2'], ['path', 'M10 6h4'], ['path', 'M10 10h4'], ['path', 'M10 14h4'], ['path', 'M10 18h4']],
  tag: [['path', 'M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z'], ['circle', 7.5, 7.5, 0.5]],
  fileX: [['path', 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z'], ['path', 'M14 2v4a2 2 0 0 0 2 2h4'], ['path', 'm14.5 12.5-5 5'], ['path', 'm9.5 12.5 5 5']],
} as const satisfies Record<string, Shape>;

export type AfterIconName = keyof typeof ICONS;

export function AfterIcon({ name, size = 20, color = 'currentColor', strokeWidth = 2, fill = 'none', style }: { name: AfterIconName; size?: number; color?: string; strokeWidth?: number; fill?: string; style?: CSSProperties }) {
  const shape: Shape = ICONS[name];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, display: 'block', ...style }}>
      {shape.map((part, i) =>
        part[0] === 'path' ? <path key={i} d={part[1]} /> : part[0] === 'circle' ? <circle key={i} cx={part[1]} cy={part[2]} r={part[3]} /> : <rect key={i} x={part[1]} y={part[2]} width={part[3]} height={part[4]} rx={part[5]} />,
      )}
    </svg>
  );
}
