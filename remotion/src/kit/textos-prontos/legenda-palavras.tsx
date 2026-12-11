import { Fragment } from 'react';
import { useCurrentFrame } from 'remotion';
import { CaptionWords } from '../motion/caption-words';
import { bodyStyle, enter, leave, alive } from '../motion/shared';
import { COLOR } from '../tokens';
import { TONES, useBox, type Position } from './shared';

export type LegendaPalavrasProps = { text?: string; estilo?: 'pill' | 'sombra'; position?: Position; perWord?: number; from?: number; to?: number };

export function LegendaPalavras({ text = 'Consulta com especialista, sem fila e sem sair de casa', estilo = 'pill', position = 'base', perWord = 9, from = 0, to }: LegendaPalavrasProps) {
  const frame = useCurrentFrame();
  const { h, w, maxW, top, bottom, wide } = useBox();
  const size = wide ? 60 : 56;
  const boxH = size * 1.3 + 56;
  const y = position === 'topo' ? top : position === 'base' ? h - bottom - boxH : (h - boxH) / 2;
  if (estilo === 'pill') {
    return <CaptionWords text={text} perPage={wide ? 4 : 3} perWord={perWord} from={from} to={to} y={y} size={size - 4} />;
  }
  if (!alive(frame, from, to)) return null;
  const words = text.split(' ');
  const budget = Math.floor(maxW / (size * 0.56));
  const pages: number[][] = [[]];
  let len = 0;
  words.forEach((wd, i) => {
    const cur = pages[pages.length - 1];
    const add = (cur.length ? 1 : 0) + wd.length;
    if (cur.length && (len + add > budget || cur.length >= 4)) {
      pages.push([]);
      len = 0;
    }
    len += (pages[pages.length - 1].length ? 1 : 0) + wd.length;
    pages[pages.length - 1].push(i);
  });
  const idx = Math.min(words.length - 1, Math.max(0, Math.floor((frame - from) / perWord)));
  const page = pages.findIndex((pg) => pg.includes(idx));
  const pageStart = from + pages[page][0] * perWord;
  const p = enter(frame, pageStart, 8);
  return (
    <div style={{ position: 'absolute', left: 0, width: w, top: y, display: 'flex', justifyContent: 'center', opacity: 1 - leave(frame, to), zIndex: 90, filter: TONES.white.shadow }}>
      <div style={{ whiteSpace: 'pre', ...bodyStyle(size + 8, COLOR.white, 500), letterSpacing: '-0.01em', opacity: p, transform: `translateY(${((1 - p) * 12).toFixed(2)}px)`, textAlign: 'center' }}>
        {pages[page].map((i, k) => (
          <Fragment key={i}>
            <span style={{ color: i === idx ? COLOR.violet200 : COLOR.white }}>{words[i]}</span>
            {k < pages[page].length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
