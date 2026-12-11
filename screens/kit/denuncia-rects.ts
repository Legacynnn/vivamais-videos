type Box = { x: number; y: number; w: number; h: number };
type Pick = () => Element | null | undefined;

const box = (r: { left: number; top: number; right: number; bottom: number }): Box => ({ x: r.left, y: r.top, w: r.right - r.left, h: r.bottom - r.top });

const union = (els: Element[]) => {
  const rs = els.map((el) => el.getBoundingClientRect());
  return box({ left: Math.min(...rs.map((r) => r.left)), top: Math.min(...rs.map((r) => r.top)), right: Math.max(...rs.map((r) => r.right)), bottom: Math.max(...rs.map((r) => r.bottom)) });
};

const all = (selector: string) => [...document.querySelectorAll(selector)];
const bodyEl = () => all('.min-h-0.shrink.overflow-y-auto.p-4').find((el) => el.getBoundingClientRect().height > 1) ?? null;
const section = (title: string) => all('h3').find((el) => el.textContent === title)?.closest('section') ?? null;
const sideSection = (title: string) => section(title);
const field = (placeholder: string) => all('textarea').find((el) => (el as HTMLTextAreaElement).placeholder === placeholder);
const statusCard = () => sideSection('Atualizar status');

const dialogPicks: Record<string, Pick> = {
  dialogo: () => bodyEl()?.closest('dialog'),
  corpo: () => bodyEl(),
  badge: () => bodyEl()?.querySelector('.astryx-badge'),
  denunciante: () => all('section').find((el) => el.textContent?.includes('Identidade protegida')),
  dados: () => section('Dados da ocorrência'),
  provas: () => section('Provas anexadas'),
  conversa: () => section('Conversa com o denunciante'),
  bolhaEmpresa: () => [...(section('Conversa com o denunciante')?.querySelectorAll('[role="log"] .justify-end .bg-primary') ?? [])].pop(),
  compositor: () => all('p').find((el) => el.textContent?.startsWith('Enter envia'))?.parentElement,
  mensagem: () => field('Escreva uma resposta ao denunciante'),
  enviarMsg: () => document.querySelector('button[aria-label="Enviar mensagem"]'),
  atualizarStatus: statusCard,
  seletor: () => {
    let el = statusCard()?.querySelector('button')?.parentElement ?? null;
    while (el && el.getBoundingClientRect().width < 250 && el.parentElement) el = el.parentElement;
    return el;
  },
  opcaoResolvida: () => all('[role="option"]').find((el) => el.textContent?.trim() === 'Resolvida'),
  texto: () => statusCard()?.querySelector('textarea'),
  atualizar: () => [...(statusCard()?.querySelectorAll('button') ?? [])].find((el) => el.textContent?.trim() === 'Atualizar status'),
  historico: () => section('Histórico'),
  pdf: () => all('button').find((el) => el.textContent?.trim() === 'Baixar relatório PDF'),
  baixarPdf: () => all('button').find((el) => el.textContent?.trim() === 'Baixar relatório PDF'),
};

const inView = new Set(['dialogo', 'corpo', 'toast']);
const whole = new Set(['badge', 'bolhaEmpresa']);

export const detailRects = () => {
  const rawBody = bodyEl()?.getBoundingClientRect();
  const dialogBottom = bodyEl()?.closest('dialog')?.getBoundingClientRect().bottom ?? Infinity;
  const body = rawBody && { left: rawBody.left, top: rawBody.top, right: rawBody.right, bottom: Math.min(rawBody.bottom, dialogBottom), width: rawBody.width, height: Math.min(rawBody.bottom, dialogBottom) - rawBody.top };
  const out: Record<string, Box> = {};
  for (const [name, pick] of Object.entries(dialogPicks)) {
    const found = pick();
    if (!found) continue;
    const r = box(found.getBoundingClientRect());
    if (name === 'corpo' && body) r.h = body.height;
    if (body && !inView.has(name)) {
      const top = Math.max(r.y, body.top);
      const bottom = Math.min(r.y + r.h, body.bottom);
      if (bottom - top < 1) continue;
      if (whole.has(name) && bottom - top < r.h - 0.5) continue;
      r.y = top;
      r.h = bottom - top;
    }
    out[name] = r;
  }
  if (body) {
    const side = document.querySelector('aside.flex.min-w-0.flex-col');
    const aside = side?.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(bodyEl() as Element).paddingTop) || 0;
    if (aside) out.coluna = { x: aside.left, y: body.top + pad, w: aside.width, h: body.bottom - body.top - pad };
    const left = side?.previousElementSibling?.getBoundingClientRect();
    const dialog = bodyEl()?.closest('dialog')?.getBoundingClientRect();
    if (aside && left && dialog) {
      const gap = aside.left - left.right;
      out.colunaEsq = { x: left.left - gap / 2, y: dialog.top, w: left.width + gap, h: dialog.height };
    }
  }
  const title = bodyEl()?.closest('dialog')?.querySelector('h2');
  if (title) {
    const range = document.createRange();
    range.selectNodeContents(title);
    out.tituloDialogo = box(range.getBoundingClientRect());
  }
  const toasts = all('[data-sonner-toast]');
  if (toasts.length) out.toast = union(toasts);
  for (const [name, r] of Object.entries(out)) out[name] = { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.w.toFixed(1), h: +r.h.toFixed(1) };
  return out;
};

export const inboxRects = () => {
  const first = document.querySelector('ul.divide-y > li');
  const row = first?.querySelector('button');
  const picks: Record<string, Element | null | undefined> = {
    contadores: document.querySelector('#root .grid.grid-cols-2'),
    urgentes: all('p').find((el) => el.textContent === 'Urgentes')?.parentElement,
    tabela: document.querySelector('section[aria-labelledby=reports-title]'),
    linhaTopo: first,
    protocoloLinha: first?.querySelector('span.font-mono'),
    gerenciar: first?.querySelector('span.rounded-full.border'),
    gerenciarTopo: first?.querySelector('span.rounded-full.border'),
    sidebarCanal: all('#root a, #root button').find((el) => el.textContent?.trim() === 'Canal de denúncias' && el.getBoundingClientRect().x < 300),
  };
  const out: Record<string, Box> = {};
  for (const [name, el] of Object.entries(picks)) if (el) out[name] = box(el.getBoundingClientRect());
  if (row && row.children.length > 1) out.linha = union([row.children[0], row.children[1]]);
  if (picks.contadores && picks.tabela) out.caixa = union([picks.contadores, picks.tabela]);
  for (const [name, r] of Object.entries(out)) out[name] = { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.w.toFixed(1), h: +r.h.toFixed(1) };
  return out;
};
