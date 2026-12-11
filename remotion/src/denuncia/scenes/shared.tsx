import type { ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { COLOR, FONT, FREE_WINDOW, Headline, LineMask, TypeLine, WordRise, type Place, type Pt, type Rect } from '@/kit';

export { FREE_WINDOW };
import { GROUNDS, SCENES, URL_PUBLICA, headlinesOf, type SceneId } from '../timeline';

export const FRAME = { w: 1080, h: 1920 };
export const SUB_WINDOW: Rect = { x: 40, y: 540, w: 1000, h: 1340 };
export const FREE_RADIUS = 40;
export const SAFE_BOTTOM = 1500;
export const DOCK_TOP = 392;

export const SCREEN = { w: 402, h: 874 };
export const K_FULL = FREE_WINDOW.h / SCREEN.h;
export const K_WIDE = FREE_WINDOW.w / SCREEN.w;
export const K_MID = 2.1;
export const K_DESK_MAX = 2;

export const full = (win: Rect = FREE_WINDOW): Place => {
  const k = win.h / SCREEN.h;
  return { ox: win.x + win.w / 2 - (SCREEN.w / 2) * k, oy: win.y, k };
};

export const wide = (top: number, win: Rect = FREE_WINDOW): Place => {
  const k = win.w / SCREEN.w;
  return { ox: win.x, oy: win.y - top * k, k };
};

export const mid = (top: number, win: Rect = FREE_WINDOW): Place => ({ ox: win.x + win.w / 2 - (SCREEN.w / 2) * K_MID, oy: win.y - top * K_MID, k: K_MID });

export const paneAt = (pane: Rect, k: number, to: Pt): Place => ({ ox: to.x - (pane.x + pane.w / 2) * k, oy: to.y - (pane.y + pane.h / 2) * k, k });

export const WINDOW_CENTRE: Pt = { x: FREE_WINDOW.x + FREE_WINDOW.w / 2, y: FREE_WINDOW.y + FREE_WINDOW.h / 2 };

export const VIEW = {
  perfil: wide(40),
  canal: wide(105),
  nova: wide(60),
  chips: wide(426),
  folha: mid(335),
  provas: mid(341),
  formFim: wide(248),
  gravador: wide(440),
  conversa: wide(180),
  compositor: mid(312),
  posicao: wide(110),
  publicoTopo: wide(0, SUB_WINDOW),
  publicoAnonima: wide(392, SUB_WINDOW),
  publicoFim: wide(1018, SUB_WINDOW),
  enviadaTopo: wide(0, SUB_WINDOW),
  enviadaSalve: wide(392, SUB_WINDOW),
} as const satisfies Record<string, Place>;

export const PANE = {
  caixa: { x: 288, y: 168, w: 1120, h: 700 },
  colunaEsq: { x: 264, y: 27, w: 598, h: 846 },
  conversa: { x: 264, y: 471, w: 598, h: 402 },
} as const satisfies Record<string, Rect>;

export const K_ROW = 1.6;
export const K_DLG = FREE_WINDOW.w / PANE.colunaEsq.w;
export const K_CONV = FREE_WINDOW.w / PANE.conversa.w;
export const K_COL = 1.94;

const rowAt = (x: number): Place => ({ ox: FREE_WINDOW.x - x * K_ROW, oy: FREE_WINDOW.y - PANE.caixa.y * K_ROW, k: K_ROW });

export const DESK = {
  linhaEsq: rowAt(PANE.caixa.x),
  linhaMeio: rowAt(540),
  linhaDir: rowAt(PANE.caixa.x + PANE.caixa.w - FREE_WINDOW.w / K_ROW),
  dialogo: { ox: FREE_WINDOW.x - PANE.colunaEsq.x * K_DLG, oy: FREE_WINDOW.y - PANE.colunaEsq.y * K_DLG, k: K_DLG },
} as const satisfies Record<string, Place>;

export const CONVERSA_TO: Pt = { x: 540, y: 980 };
export const COLUNA_TO: Pt = WINDOW_CENTRE;

export const TOUCH = { appear: 14, press: 8, leave: 6 };
export const touchSize = (k: number) => Math.min(1.9, Math.max(1, k / 1.3));
export const cursorSize = (k: number) => (1.7 * k) / 2.5;
export const tipAt = (p: Pt, size: number): Pt => ({ x: p.x - 5.17 * size, y: p.y - 2.5 * size });

export const CARD = { lockupW: 620, lockupTop: 640, textTop: 880, textSize: 60 };
export const URL_BLOCK = { top: 396, baseSize: 40, pathSize: 56 };

export const MODE = {
  abertura: 'cartão → mergulho pelo símbolo',
  perfil: 'tela solta',
  canal: 'tela solta',
  anonima: 'tela solta',
  'tipo-local': 'tela solta',
  gravar: 'tela solta (conceito)',
  galeria: 'tela solta (conceito)',
  enviar: 'tela solta',
  caixa: 'painel solto',
  identidade: 'painel solto',
  conversa: 'painel solto',
  resposta: 'tela solta',
  posicionamento: 'painel solto',
  resolvida: 'tela solta',
  'link-publico': 'cartão de ato → página solta',
  fim: 'página solta → cartão',
} as const satisfies Record<SceneId, string>;

export const HANDOFF = {
  abertura: 'denuncia-perfil--default',
  perfil: 'denuncia-canal--default',
  canal: 'denuncia-canal--default',
  anonima: 'denuncia-nova--titulo',
  'tipo-local': 'denuncia-nova--local-sem-data',
  gravar: 'denuncia-provas-conceito--gravado',
  galeria: 'denuncia-provas-conceito--provas-completo',
  enviar: 'denuncia-detalhe--recebida',
  caixa: 'denuncias-inbox--default',
  identidade: 'denuncias-detalhe--recebida',
  conversa: 'denuncias-detalhe--andamento-respondida-conversa',
  resposta: 'denuncia-detalhe--andamento',
  posicionamento: 'denuncias-detalhe--resolvida-pdf-toast',
  resolvida: 'denuncia-detalhe--resolvida',
  'link-publico': 'canal-publico-movel--form',
  fim: 'lockup',
} as const satisfies Record<SceneId, string>;

export function Stage({ children }: { children?: ReactNode }) {
  return <AbsoluteFill style={{ fontFamily: FONT.body, color: COLOR.ink900 }}>{children}</AbsoluteFill>;
}

export function Titles({ id }: { id: SceneId }) {
  return (
    <>
      {headlinesOf(id).map((h) => {
        if (h.kind === 'WordRise') return <WordRise key={h.slot} text={h.text} accent={h.accent} from={h.from} to={h.to} late={h.late} enter={h.enter} exit={h.exit} />;
        if (h.kind === 'LineMask') return <LineMask key={h.slot} lines={h.lines ?? [h.text]} accent={h.accent} from={h.from} to={h.to} enter={h.enter} exit={h.exit} />;
        if (h.kind === 'Headline') return <Headline key={h.slot} text={h.text} accent={h.accent} from={h.from} to={h.to} enter={h.enter} exit={h.exit} />;
        return null;
      })}
    </>
  );
}

export const URL_PARTS = [
  { text: URL_PUBLICA.base, size: URL_BLOCK.baseSize, color: COLOR.ink600, br: true },
  { text: URL_PUBLICA.path, size: URL_BLOCK.pathSize, color: COLOR.violet600 },
] as const;

export function UrlLine({ from = -1000, to }: { from?: number; to?: number }) {
  return <TypeLine parts={URL_PARTS} from={from} to={to} y={URL_BLOCK.top} />;
}

export function Placeholder({ id }: { id: SceneId }) {
  const scene = SCENES.find((s) => s.id === id);
  const lines = headlinesOf(id).map((h) => `${h.slot} · ${h.text}`);
  return (
    <Stage>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 24, padding: 88, textAlign: 'center' }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: 56, letterSpacing: '-0.035em' }}>
          {String(scene?.n ?? 0).padStart(2, '0')} · {id}
        </div>
        <div style={{ fontSize: 32, color: COLOR.violet600 }}>{MODE[id]}</div>
        {lines.map((l) => (
          <div key={l} style={{ fontSize: 36, color: COLOR.ink600 }}>
            {l}
          </div>
        ))}
        <div style={{ fontSize: 28, color: COLOR.ink500 }}>
          {scene?.frames} f · chão {scene ? GROUNDS[scene.act] : ''} · fim em {HANDOFF[id]}
        </div>
      </AbsoluteFill>
    </Stage>
  );
}
