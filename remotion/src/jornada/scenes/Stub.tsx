import type { CSSProperties, ReactNode } from 'react';
import { FONT } from '../kit/brand';
import { useFilmFrame } from '../kit/film';
import type { ShotId } from '../kit/timeline';

export function StubLabel({ scene, shot, x = 32, y = 28 }: { scene: string; shot: ShotId; x?: number; y?: number }) {
  const frame = useFilmFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, fontFamily: FONT.display, color: '#17151e' }}>
      <div style={{ fontSize: 40, lineHeight: '44px', fontWeight: 500, letterSpacing: '-0.02em' }}>{scene} · stub</div>
      <div style={{ marginTop: 6, fontFamily: FONT.body, fontSize: 16, color: '#726f80' }}>
        shot {shot} · f {frame}
      </div>
    </div>
  );
}

export function Block({ id, x, y, w, h, label, tone = 'soft', press, style }: { id?: string; x: number; y: number; w: number; h: number; label: ReactNode; tone?: 'soft' | 'solid' | 'line'; press?: string; style?: CSSProperties }) {
  const look: CSSProperties =
    tone === 'solid' ? { background: '#7e3bed', color: '#ffffff' } : tone === 'line' ? { background: '#ffffff', color: '#17151e', boxShadow: 'inset 0 0 0 1px #e6e4ec' } : { background: '#ebe1fd', color: '#451391' };
  return (
    <div
      data-ledger={id}
      data-press={press}
      style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 14, display: 'flex', alignItems: 'center', padding: '0 16px', boxSizing: 'border-box', fontFamily: FONT.body, fontSize: 15, fontWeight: 500, overflow: 'hidden', ...look, ...style }}
    >
      {label}
    </div>
  );
}

export function RoomStub({ shot, timer, chip, panel }: { shot: ShotId; timer: string; chip: string; panel: boolean }) {
  return (
    <>
      <Block x={0} y={0} w={1180} h={56} tone="line" label={`Maria Lima · 34 anos · alergia a ibuprofeno · ${timer}`} />
      <Block id="room.record" x={0} y={68} w={panel ? 560 : 700} h={700} tone="line" label="Prontuário" style={{ alignItems: 'flex-start', paddingTop: 16 }} />
      {panel ? <Block id="room.panel" x={572} y={68} w={180} h={700} label="IA da consulta" style={{ alignItems: 'flex-start', paddingTop: 16 }} /> : null}
      <Block id="room.video" x={764} y={68} w={416} h={234} tone="solid" label="Maria" />
      <Block id="room.widget" x={764} y={314} w={416} h={120} tone="line" label={`Ouvindo a consulta · ${chip}`} />
      <Block id="room.notes" x={764} y={446} w={416} h={322} tone="line" label="Anotações" style={{ alignItems: 'flex-start', paddingTop: 16 }} />
      <StubLabel scene="Sala" shot={shot} x={24} y={620} />
    </>
  );
}
