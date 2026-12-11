export type TalkFormat = '9:16' | '16:9';

export type Layout = 'full' | 'split' | 'app' | 'pip';

export type EnterKind = 'auto' | 'cut' | 'punch' | 'blur' | 'zoom' | 'whip' | 'through';

export type Framing = { x: number; y: number; zoom: number };

export type Word = { w: string; s: number; e: number; p?: number };

export type Source = {
  id: string;
  label: string;
  file: string;
  w?: number;
  h?: number;
  srcFps?: number;
  duration?: number;
};

export type AppRef = { beat: string; opts?: Record<string, unknown> };

export type LetteringLine = { text: string; cue?: string; accent?: boolean };

export type Lettering = { lines: LetteringLine[] };

export type Clip = {
  id: string;
  src: string;
  in: number;
  out: number;
  layout: Layout;
  split?: number;
  framing?: Framing;
  app?: AppRef;
  enter?: EnterKind;
  caption?: { off?: boolean; text?: string };
  text?: { text: string; accent?: string };
  lettering?: Lettering;
  note?: string;
};

export type Cut = {
  id: string;
  title: string;
  format: TalkFormat;
  clips: Clip[];
  captions: boolean;
  ground?: 'tile' | 'white' | 'mesh';
};

export type TalkDoc = {
  id: string;
  title: string;
  fps: number;
  prompt?: string;
  fixes?: Record<string, string>;
  sources: Source[];
  cuts: Cut[];
};

export type Timed = Clip & { from: number; frames: number; index: number; run: number; runFrom: number; punch: boolean };

export const LAYOUTS: { id: Layout; label: string; hint: string }[] = [
  { id: 'full', label: 'Médico cheio', hint: 'Só o médico, tela inteira.' },
  { id: 'split', label: '50/50', hint: '9:16: app em cima, médico embaixo. 16:9: médico à esquerda, app à direita.' },
  { id: 'app', label: 'Só app', hint: 'O app ocupa tudo; a voz continua.' },
  { id: 'pip', label: 'App + médico no canto', hint: 'App ocupa tudo, médico numa janela no canto.' },
];

export const ENTERS: { id: EnterKind; label: string; hint: string }[] = [
  { id: 'auto', label: 'Automático', hint: 'Mesmo take: corte invisível. Outro take: punch-in alternado.' },
  { id: 'cut', label: 'Corte seco', hint: 'Sem efeito.' },
  { id: 'punch', label: 'Punch-in', hint: 'Troca o zoom do médico no corte; esconde o pulo do take.' },
  { id: 'blur', label: 'Foco', hint: 'Desfoca e refoca em 18 frames.' },
  { id: 'zoom', label: 'Zoom-blur', hint: 'Avança com desfoque radial; virada de assunto.' },
  { id: 'whip', label: 'Whip', hint: 'Deslize lateral com desfoque; mudança de tema.' },
  { id: 'through', label: 'Atravessar', hint: 'A tela do app anterior cresce para a câmera, desfoca e some; o médico já está inteiro atrás. Para sair de um título ou de "Só app".' },
];

export const MORPH = 20;

export const framesOf = (c: Pick<Clip, 'in' | 'out'>, fps: number) => Math.max(1, Math.round((c.out - c.in) * fps));

const sameApp = (a?: AppRef, b?: AppRef) => (a?.beat ?? '') === (b?.beat ?? '') && JSON.stringify(a?.opts ?? {}) === JSON.stringify(b?.opts ?? {});

export function timeline(cut: Cut, fps: number): Timed[] {
  let from = 0;
  let run = 0;
  let runFrom = 0;
  let punch = false;
  return cut.clips.map((c, index) => {
    const prev = cut.clips[index - 1];
    const frames = framesOf(c, fps);
    if (prev && !sameApp(prev.app, c.app)) {
      run += 1;
      runFrom = from;
    }
    const contiguous = prev && prev.src === c.src && Math.abs(prev.out - c.in) < 0.05;
    const kind = c.enter ?? 'auto';
    if (prev && (kind === 'punch' || (kind === 'auto' && !contiguous))) punch = !punch;
    const t: Timed = { ...c, from, frames, index, run, runFrom, punch };
    from += frames;
    return t;
  });
}

export const totalFrames = (cut: Cut, fps: number) => Math.max(1, cut.clips.reduce((a, c) => a + framesOf(c, fps), 0));

export const clipAt = (items: Timed[], frame: number) => items.find((c) => frame >= c.from && frame < c.from + c.frames) ?? items[items.length - 1];

export function captionWords(clip: Clip, words: Word[], fixes: Record<string, string> = {}): Word[] {
  const inside = words.filter((w) => w.s >= clip.in - 0.05 && w.s < clip.out - 0.04);
  const fix = (w: string) => {
    const bare = w.replace(/[.,!?…]+$/, '');
    return fixes[bare] ? fixes[bare] + w.slice(bare.length) : w;
  };
  const base = inside.map((w) => ({ ...w, w: fix(w.w) }));
  const override = clip.caption?.text?.trim();
  if (!override) return base;
  const tokens = override.split(/\s+/);
  if (tokens.length === base.length) return base.map((w, i) => ({ ...w, w: tokens[i] }));
  const start = base[0]?.s ?? clip.in;
  const end = base[base.length - 1]?.e ?? clip.out;
  const step = (end - start) / Math.max(1, tokens.length);
  return tokens.map((w, i) => ({ w, s: start + i * step, e: start + (i + 1) * step }));
}
