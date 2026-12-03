import { AbsoluteFill } from 'remotion';
import { COLOR, FONT, Ground, Scene, type GroundId } from '..';

export const FUNDOS_FRAMES = 90;

const ITEMS: { id: GroundId; label: string }[] = [
  { id: 'tile', label: 'tile  #F6F5F9' },
  { id: 'white', label: 'branco  #FDFCFF' },
  { id: 'mesh', label: 'mesh violeta suave' },
];

export function EstiloFundos() {
  return (
    <Scene ground="white">
      <AbsoluteFill style={{ flexDirection: 'row', gap: 40, padding: 120, alignItems: 'stretch' }}>
        {ITEMS.map((g) => (
          <div key={g.id} style={{ flex: 1, position: 'relative', borderRadius: 32, overflow: 'hidden', boxShadow: `0 0 0 2px ${COLOR.ink200}` }}>
            <Ground id={g.id} />
            <div style={{ position: 'absolute', left: 32, bottom: 32, fontFamily: FONT.display, fontWeight: 500, fontSize: 36, color: COLOR.ink900 }}>{g.label}</div>
          </div>
        ))}
      </AbsoluteFill>
    </Scene>
  );
}
