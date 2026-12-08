import type { ReactNode } from 'react';
import { ACCENT_GRADIENT, COLOR, EASE, FONT, ramp } from '../kit/tokens';
import { Phone, phonePlace } from '../kit/devices';
import { Screen } from '../kit/screen';
import type { TalkFormat } from './schema';

export type BeatCtx = {
  f: number;
  frames: number;
  fps: number;
  w: number;
  h: number;
  format: TalkFormat;
  opts: Record<string, unknown>;
  cue: (word: string, fallback: number, nth?: number) => number;
};

export const bare = (w: string) => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

export function cueFrom(list: { w: string; f: number }[], lead = 3) {
  return (word: string, fallback: number, nth = 0) => {
    const key = bare(word);
    const exact = list.filter((x) => bare(x.w) === key);
    const hits = exact.length ? exact : list.filter((x) => bare(x.w).startsWith(key));
    const hit = hits[Math.min(nth, hits.length - 1)];
    return hit ? Math.max(0, Math.round(hit.f - lead)) : fallback;
  };
}

export type BeatOpt = { key: string; label: string; kind: 'text' | 'screen' | 'select'; options?: string[] };

export type BeatDef = {
  id: string;
  label: string;
  hint: string;
  group: string;
  audience?: 'paciente' | 'medico' | 'empresa';
  frames?: number;
  sample?: Record<string, unknown>;
  opts?: BeatOpt[];
  render: (c: BeatCtx) => ReactNode;
};

export const phoneFit = (c: Pick<BeatCtx, 'w' | 'h' | 'format'>, bleed = 0.18) => {
  const k = c.format === '9:16' ? Math.min((c.w * 0.62) / 402, (c.h * (1 + bleed)) / 874) : Math.min((c.w * 0.5) / 402, (c.h * 0.86) / 874);
  const cy = c.format === '9:16' ? c.h * 0.08 + (874 * k) / 2 : c.h / 2;
  return phonePlace(c.w / 2, cy, k);
};

function TextBeat({ c }: { c: BeatCtx }) {
  const text = String(c.opts.text ?? 'Agora quem escreve é a IA');
  const accent = c.opts.accent ? String(c.opts.accent) : '';
  const p = ramp(c.f, 0, 20, EASE.out);
  const at = accent ? text.indexOf(accent) : -1;
  const size = c.format === '9:16' ? Math.min(96, (c.w * 0.84) / Math.max(8, text.length * 0.5)) : Math.min(84, (c.w * 0.8) / Math.max(8, text.length * 0.52));
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 72 }}>
      <div style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: size, lineHeight: 1.08, letterSpacing: '-0.035em', color: COLOR.ink900, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
        {at >= 0 ? (
          <>
            {text.slice(0, at)}
            <span style={{ backgroundImage: ACCENT_GRADIENT, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{accent}</span>
            {text.slice(at + accent.length)}
          </>
        ) : (
          text
        )}
      </div>
    </div>
  );
}

function ScreenBeat({ c }: { c: BeatCtx }) {
  const id = String(c.opts.screen ?? 'post-consultation--ready');
  const place = phoneFit(c);
  const rise = ramp(c.f, 0, 24, EASE.out);
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - rise) * 60}px)`, opacity: rise }}>
      <Phone place={place}>
        <Screen id={id} />
      </Phone>
    </div>
  );
}

export const BASE_BEATS: BeatDef[] = [
  { id: 'texto', label: 'Frase', hint: 'Uma frase grande no painel do app.', group: 'Texto', opts: [{ key: 'text', label: 'Texto', kind: 'text' }, { key: 'accent', label: 'Destaque', kind: 'text' }], render: (c) => <TextBeat c={c} /> },
  { id: 'tela', label: 'Tela parada', hint: 'Uma tela real do app no celular.', group: 'Telas', opts: [{ key: 'screen', label: 'Tela', kind: 'screen' }], render: (c) => <ScreenBeat c={c} /> },
];
