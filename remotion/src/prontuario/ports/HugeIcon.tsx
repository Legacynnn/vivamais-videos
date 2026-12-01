import { createElement, type CSSProperties } from 'react';

export type IconData = readonly (readonly [string, Record<string, string | number>])[];

export function HugeIcon({ icon, size = 20, color = 'currentColor', strokeWidth, style }: { icon: IconData; size?: number; color?: string; strokeWidth?: number; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ color, flexShrink: 0, display: 'block', ...style }}>
      {icon.map(([tag, attrs], index) => {
        const { key: _key, ...rest } = attrs;
        return createElement(tag, { key: index, ...rest, ...(strokeWidth && 'strokeWidth' in rest ? { strokeWidth } : {}) });
      })}
    </svg>
  );
}
