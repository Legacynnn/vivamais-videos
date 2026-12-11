type Box = { x: number; y: number; w: number; h: number };
type Pick = () => Element | null | undefined;

const one = (selector: string) => document.querySelector(selector);
const rail = () => one('aside nav[aria-label="Menu do médico"]')?.closest('aside');
const page = () => one('main');
const scroller = () => one('[data-ai-anchor="patient.header"]')?.closest('.overflow-y-auto');

const boxOf = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
};

const within = (r: Box, clip: Box): Box | null => {
  const x = Math.max(r.x, clip.x);
  const y = Math.max(r.y, clip.y);
  const right = Math.min(r.x + r.w, clip.x + clip.w);
  const bottom = Math.min(r.y + r.h, clip.y + clip.h);
  return right - x < 1 || bottom - y < 1 ? null : { x, y, w: right - x, h: bottom - y };
};

const measure = (picks: Record<string, Pick>, clip?: Element | null, free: string[] = []) => {
  const frame = clip ? boxOf(clip) : null;
  const out: Record<string, Box> = {};
  for (const [name, pick] of Object.entries(picks)) {
    const el = pick();
    if (!el) continue;
    const raw = boxOf(el);
    if (raw.w < 1 || raw.h < 1) continue;
    const r = frame && !free.includes(name) ? within(raw, frame) : raw;
    if (r) out[name] = { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.w.toFixed(1), h: +r.h.toFixed(1) };
  }
  return out;
};

export const homeRects = () => {
  const out = measure({
    logo: () => rail()?.querySelector('a[aria-label="Viva Mais"] svg'),
    navAgenda: () => one('[data-ai-anchor="nav.agenda"]'),
    navPlantao: () => one('[data-ai-anchor="nav.oncall"]'),
    navFinanceiro: () => one('[data-ai-anchor="nav.finance"]'),
    navModelos: () => one('[data-ai-anchor="nav.library"]'),
    conteudo: page,
  });
  const shell = rail()?.parentElement;
  const content = page();
  if (shell && content) {
    const s = boxOf(shell);
    out.trilho = { x: +s.x.toFixed(1), y: +s.y.toFixed(1), w: +(boxOf(content).x - s.x).toFixed(1), h: +s.h.toFixed(1) };
  }
  return out;
};

export const patientRects = () =>
  measure(
    {
      rolagem: scroller,
      proxima: () => [...document.querySelectorAll('[data-ai-anchor="patient.header"] dt')].find((el) => el.textContent?.trim() === 'Próxima consulta')?.parentElement,
      ficha: () => one('[data-ai-anchor="patient.health"]'),
      historico: () => [...document.querySelectorAll('[data-ai-anchor="patient.health"] ul')].find((el) => el.previousElementSibling?.textContent?.trim().startsWith('Histórico de saúde'))?.parentElement,
    },
    scroller(),
    ['rolagem'],
  );

export const roomRects = () =>
  measure({
    topo: () => one('[data-ai-anchor="room.finalize"]')?.closest('header'),
    prontuario: () => one('section[aria-label="Prontuário"]'),
    falarIa: () => one('[data-ai-anchor="room.ai"]'),
    ia: () => one('section[aria-label="IA da consulta"]'),
  });
