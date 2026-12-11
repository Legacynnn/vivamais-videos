import type { ReactNode } from 'react';
import { Img, staticFile } from 'remotion';
import { COLOR, FONT } from '../../kit/tokens';
import type { BeatCtx, BeatDef } from '../beats';

const GLOWS = [
  { color: COLOR.violet300, x: 0.04, y: 1.02, r: 0.62, a: 0.85, dx: 0.06, dy: 0.035, speed: 0.03 },
  { color: COLOR.azure300, x: 0.5, y: 1.14, r: 0.55, a: 0.55, dx: 0.09, dy: 0.03, speed: 0.024 },
  { color: COLOR.iris400, x: 0.98, y: 0.98, r: 0.58, a: 0.75, dx: 0.05, dy: 0.04, speed: 0.034 },
  { color: COLOR.violet100, x: 0.1, y: -0.08, r: 0.5, a: 0.6, dx: 0.04, dy: 0.02, speed: 0.026 },
];

const SHINE = `linear-gradient(100deg, ${COLOR.violet600} 0%, ${COLOR.iris500} 35%, ${COLOR.violet200} 48%, ${COLOR.azure500} 62%, ${COLOR.violet600} 100%)`;

function splitHalf(text: string) {
  const words = text.split(' ');
  if (words.length < 3) return [text];
  const gap = (i: number) => Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length);
  let best = 1;
  for (let i = 2; i < words.length; i++) if (gap(i) < gap(best)) best = i;
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}

function withAccent(line: string, accent: string, f: number): ReactNode {
  const at = accent ? line.indexOf(accent) : -1;
  if (at < 0) return line;
  const sweep = ((f * 2.2) % 160) - 30;
  return (
    <>
      {line.slice(0, at)}
      <span style={{ backgroundImage: SHINE, backgroundSize: '300% 100%', backgroundPosition: `${sweep}% 50%`, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent', opacity: 1 / 0.72 }}>{accent}</span>
      {line.slice(at + accent.length)}
    </>
  );
}

// Fully drawn on frame 0 so the first frame doubles as the cover; motion only adds on top.
function Titulo({ c }: { c: BeatCtx }) {
  const wide = c.w > c.h;
  const one = String(c.opts.linha1 ?? 'Conheça a IA no prontuário');
  const two = String(c.opts.linha2 ?? 'da Viva Mais');
  const accent = String(c.opts.destaque ?? 'IA');
  const lines = wide ? [one] : splitHalf(one);
  const longest = Math.max(two.length, ...lines.map((l) => l.length));
  const size = Math.min(wide ? 112 : 108, (c.w * (wide ? 0.72 : 0.84)) / (longest * 0.5));
  const span = wide ? c.w : c.w * 1.3;
  const t = Math.min(1, c.f / Math.max(1, c.frames));
  const logoW = wide ? 300 : 340;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: `linear-gradient(180deg, ${COLOR.white} 0%, ${COLOR.tile} 100%)` }}>
      {GLOWS.map((g, i) => {
        const r = g.r * span;
        const x = (g.x + Math.sin(c.f * g.speed + i) * g.dx) * c.w;
        const y = (g.y + Math.cos(c.f * g.speed * 0.8 + i * 2) * g.dy) * c.h;
        return <div key={i} style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${g.color} 0%, transparent 68%)`, opacity: g.a, filter: `blur(${(span * 0.04).toFixed(0)}px)` }} />;
      })}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${(1 + 0.035 * t).toFixed(4)})`, padding: `0 ${wide ? 96 : 56}px` }}>
        <Img src={staticFile('logos/lockup-violeta.svg')} style={{ width: logoW, height: logoW * (88.82 / 343.95), display: 'block', marginBottom: size * 0.62, transform: `translateY(${(-6 * t).toFixed(2)}px)` }} />
        <div style={{ fontFamily: FONT.body, fontWeight: 500, fontSize: size, lineHeight: 1.12, letterSpacing: '-0.035em', textAlign: 'center' }}>
          {lines.map((l, i) => (
            <div key={l} style={{ color: COLOR.ink500, opacity: 0.72, transform: `translateY(${(Math.sin(c.f * 0.06 + i) * 3).toFixed(2)}px)` }}>
              {withAccent(l, accent, c.f)}
            </div>
          ))}
          <div style={{ color: COLOR.ink900, transform: `translateY(${(Math.sin(c.f * 0.06 + 2) * 3).toFixed(2)}px)` }}>{two}</div>
        </div>
      </div>
    </div>
  );
}

export const TITULO_BEATS: BeatDef[] = [
  {
    id: 'titulo',
    label: 'Título de abertura',
    hint: 'Cartão de abertura: logo, fundo claro com brilhos em degradê, linha 1 em cinza (com uma palavra em destaque no degradê da marca) e linha 2 em preto. Já aparece inteiro no quadro 0 (serve de capa). Use com Só app, legenda desligada, e entre no clipe seguinte com "Atravessar".',
    group: 'Texto',
    frames: 60,
    sample: { linha1: 'Conheça a IA no prontuário', linha2: 'da Viva Mais', destaque: 'IA' },
    opts: [
      { key: 'linha1', label: 'Linha 1 (cinza)', kind: 'text' },
      { key: 'linha2', label: 'Linha 2 (preta)', kind: 'text' },
      { key: 'destaque', label: 'Destaque na linha 1', kind: 'text' },
    ],
    render: (c) => <Titulo c={c} />,
  },
];
