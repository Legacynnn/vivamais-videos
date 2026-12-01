import { StatusIcons } from '../../jornada/ports/PhoneShell';
import { F, SCREEN } from './mobile';

export const PAGES_CLASS = 'vm-pages';

export function HidePageBars() {
  return <style>{`.${PAGES_CLASS} [data-statusbar]{visibility:hidden}.vm-system [data-statusbar]{visibility:visible}`}</style>;
}

export function SystemBar({ time, color }: { time: string; color: string }) {
  return (
    <div className="vm-system" style={{ position: 'absolute', left: 0, top: 0, width: SCREEN.w, height: SCREEN.top, zIndex: 200000, pointerEvents: 'none' }}>
      <span style={{ position: 'absolute', left: 38, top: 14, fontFamily: F.text, fontWeight: 600, fontSize: 16, lineHeight: '22px', color, letterSpacing: -0.2 }}>{time}</span>
      <StatusIcons color={color} />
    </div>
  );
}
