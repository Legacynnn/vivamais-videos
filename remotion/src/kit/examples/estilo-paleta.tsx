import { AbsoluteFill } from 'remotion';
import { ACCENT_GRADIENT, COLOR, FONT, Scene } from '..';

export const PALETA_FRAMES = 60;

const ROWS: { name: string; chips: string[] }[] = [
  { name: 'violet', chips: [COLOR.violet50, COLOR.violet100, COLOR.violet200, COLOR.violet300, COLOR.violet400, COLOR.violet500, COLOR.violet600, COLOR.violet700, COLOR.violet800] },
  { name: 'iris', chips: [COLOR.iris300, COLOR.iris400, COLOR.iris500] },
  { name: 'azure', chips: [COLOR.azure300, COLOR.azure500] },
  { name: 'ink', chips: [COLOR.ink100, COLOR.ink200, COLOR.ink500, COLOR.ink600, COLOR.ink900] },
  { name: 'fundo', chips: [COLOR.tile, COLOR.white] },
];

export function EstiloPaleta() {
  return (
    <Scene ground="white">
      <AbsoluteFill style={{ padding: 120, gap: 28, justifyContent: 'center' }}>
        {ROWS.map((r) => (
          <div key={r.name} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 160, fontFamily: FONT.display, fontWeight: 500, fontSize: 32 }}>{r.name}</div>
            {r.chips.map((c) => (
              <div key={c} style={{ width: 96, height: 72, borderRadius: 16, background: c, boxShadow: `0 0 0 2px ${COLOR.ink200}` }} />
            ))}
          </div>
        ))}
        <div style={{ marginTop: 12, height: 14, width: 700, borderRadius: 7, background: ACCENT_GRADIENT }} />
      </AbsoluteFill>
    </Scene>
  );
}
