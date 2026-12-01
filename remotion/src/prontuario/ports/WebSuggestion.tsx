import type { CSSProperties, ReactNode } from 'react';
import '../../gen/site.css';
import { FONT } from '../../jornada/kit/brand';
import { Caret, DOC_FONT, DialogFrame, DialogHeader, Orb, SalaCtx, clamp01, cn, usePress, pressStyle } from '../../jornada/ports/SalaParts';

export const SUGGESTION_TYPE = 'Orientações';
export const SUGGESTION_TEXT = 'Pausas de tela a cada 50 minutos. Aumentar a ingestão de água.';
export const SUGGESTION_QUOTE = { at: '14:42', who: 'Você', text: 'Faça pausas de tela a cada 50 minutos e beba mais água.' };
export const SUGGESTION_APPEND = ' Retorno em 14 dias.';

export type SuggestionBlockState = {
  frame: number;
  enter: number;
  pressed: string | null;
  hover: string | null;
};

export type SuggestionPreviewState = {
  frame: number;
  open: number;
  reveal: number;
  typed: string;
  editing: boolean;
  pressed: string | null;
  hover: string | null;
};

export const SUGGESTION_BLOCK_SAMPLE: SuggestionBlockState = { frame: 0, enter: 1, pressed: null, hover: null };

export const SUGGESTION_PREVIEW_SAMPLE: SuggestionPreviewState = { frame: 0, open: 1, reveal: 1, typed: '', editing: false, pressed: null, hover: null };

const rgba = (rgb: string, alpha: number) => `rgb(${rgb} / ${String(alpha)})`;
const V200 = '214 195 251';
const V100 = '235 225 253';
const A200 = '192 218 251';
const A100 = '221 235 253';

const BLOCK_BACKGROUND = `linear-gradient(115deg, ${rgba(V200, 0.34)} 0%, ${rgba(A200, 0.26)} 55%, ${rgba(V100, 0.3)} 100%)`;

const liveBackground = (frame: number): CSSProperties => ({
  backgroundColor: '#fff',
  backgroundImage: `linear-gradient(115deg, ${rgba(V200, 0.46)} 0%, ${rgba(A200, 0.38)} 30%, ${rgba(V100, 0.4)} 60%, ${rgba(A100, 0.34)} 100%)`,
  backgroundSize: '260% 100%',
  backgroundPosition: `${(50 * (1 - Math.cos((frame / 150) * Math.PI))).toFixed(2)}% 0`,
});

function Ctx({ frame, pressed, hover, children }: { frame: number; pressed: string | null; hover: string | null; children: ReactNode }) {
  return <SalaCtx.Provider value={{ frame, pressed, hover }}>{children}</SalaCtx.Provider>;
}

function SuggestionBlockBody({ enter }: { enter: number }) {
  const accept = usePress('aceitar-web');
  const discard = usePress('descartar-web');
  return (
    <section
      data-part="suggestion-block"
      data-lift="l5-suggestion"
      aria-label="Sugestão da IA em Orientações"
      className="my-1.5 flex flex-col gap-1 rounded-lg px-3 pt-1.5 pb-2 font-sans"
      style={{ backgroundColor: '#fff', backgroundImage: BLOCK_BACKGROUND, opacity: clamp01(enter), transform: `translateY(${((1 - clamp01(enter)) * 4).toFixed(2)}px)` }}
    >
      <header className="flex min-h-7 items-center justify-between gap-2">
        <span className="text-muted-foreground flex min-w-0 items-center gap-1.5 font-sans text-[12px] leading-4">
          <Orb size={16} state="idle" />
          <span className="text-foreground shrink-0 font-semibold">Sugestão da IA</span>
          <span className="truncate">
            <span style={{ textDecoration: 'underline dotted', textUnderlineOffset: 2 }}>ouvido às {SUGGESTION_QUOTE.at}</span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-0.5">
          <span
            data-press="descartar-web"
            className="text-muted-foreground inline-flex h-7 items-center rounded-full px-2.5 text-[13px] font-medium"
            style={{ ...pressStyle(discard.isPressed), ...(discard.isHover ? { background: '#fff', color: '#17151e' } : null) }}
          >
            Descartar
          </span>
          <span
            data-press="aceitar-web"
            className="inline-flex h-7 items-center rounded-full px-3 text-[13px] font-semibold text-white"
            style={{ background: accept.isHover ? 'rgb(23 21 30 / 0.9)' : '#17151e', ...pressStyle(accept.isPressed) }}
          >
            Aceitar
          </span>
        </span>
      </header>
      <span className="text-foreground block text-[15px] leading-6" style={{ fontFamily: DOC_FONT }}>
        {SUGGESTION_TEXT}
      </span>
    </section>
  );
}

export function SuggestionBlock({ s }: { s: SuggestionBlockState }) {
  return (
    <Ctx frame={s.frame} pressed={s.pressed} hover={s.hover}>
      <SuggestionBlockBody enter={s.enter} />
    </Ctx>
  );
}

function DialogButton({ id, label, quiet = false, kbd }: { id: string; label: string; quiet?: boolean; kbd?: string }) {
  const press = usePress(id);
  return (
    <span
      data-press={id}
      className={cn('flex h-9 items-center rounded-lg px-3.5 text-[13px]', quiet ? 'text-muted-foreground font-medium' : 'font-semibold text-white')}
      style={{
        ...pressStyle(press.isPressed),
        ...(quiet ? (press.isHover ? { background: '#f6f5f9', color: '#17151e' } : null) : { background: press.isHover ? 'rgb(23 21 30 / 0.9)' : '#17151e' }),
      }}
    >
      {label}
      {kbd ? (
        <kbd className="ml-2 rounded-[4px] px-1 font-sans text-[11px] font-medium" style={{ background: 'rgb(255 255 255 / 0.15)' }}>
          {kbd}
        </kbd>
      ) : null}
    </span>
  );
}

function PreviewParts({ s }: { s: SuggestionPreviewState }) {
  const writing = s.reveal < 1;
  const base = SUGGESTION_TEXT.slice(0, Math.round(SUGGESTION_TEXT.length * clamp01(s.reveal)));
  return (
    <>
      <figure className="flex items-start gap-3 rounded-[10px] px-3.5 py-2.5" style={{ background: '#f6f5f9' }}>
        <span className="text-muted-foreground mt-0.5 flex shrink-0 flex-col text-[12px] leading-4 font-medium tabular-nums">
          {SUGGESTION_QUOTE.at}
          <span>{SUGGESTION_QUOTE.who}</span>
        </span>
        <blockquote className="text-[14px] leading-5" style={{ color: '#55525f' }}>
          “{SUGGESTION_QUOTE.text}”
        </blockquote>
      </figure>
      <div className="mt-3 rounded-[10px] p-3" style={{ background: '#ecebef' }}>
        <article
          aria-label={`Como fica em ${SUGGESTION_TYPE}`}
          className="flex flex-col gap-2 rounded-lg px-6 py-5"
          style={{ background: '#fff', boxShadow: '0 0 0 1px rgb(0 0 0 / 0.05), 0 10px 28px -14px rgb(23 21 30 / 0.16)' }}
        >
          <h3 className="text-foreground text-[15px] leading-[22px] font-semibold" style={{ fontFamily: FONT.display }}>
            {SUGGESTION_TYPE}
          </h3>
          <div className="flex flex-col gap-2 overflow-hidden rounded-lg px-3 py-2.5" style={liveBackground(s.frame)}>
            <span className="text-foreground flex items-center gap-1.5 font-sans text-[12px] leading-4 font-semibold">
              <Orb size={16} state={writing ? 'writing' : 'idle'} />
              {writing ? 'IA escrevendo…' : 'Entra assim · clique para editar'}
            </span>
            <p data-press="suggest-text" className="text-foreground block text-[15px] leading-6 whitespace-pre-wrap" style={{ fontFamily: DOC_FONT }}>
              {base}
              {s.typed}
              {writing && base.length > 0 ? <Caret /> : null}
              {!writing && s.editing ? <Caret /> : null}
            </p>
          </div>
        </article>
      </div>
      <footer className="mt-4 flex items-center gap-2">
        <span className="grow" />
        <DialogButton id="descartar-dialog" label="Descartar" quiet />
        <DialogButton id="inserir" label="Inserir no prontuário" kbd="⌘↵" />
      </footer>
    </>
  );
}

function PreviewBody({ s }: { s: SuggestionPreviewState }) {
  return (
    <DialogFrame open={s.open} width={620} part="suggest-dialog-modal" className="p-6">
      <DialogHeader title={`A IA sugere para ${SUGGESTION_TYPE}`} subtitle="Ouviu na consulta. Revise e edite antes de inserir." closeId="suggest-close" />
      <div data-lift="l6-dialog-body" className="mt-4">
        <PreviewParts s={s} />
      </div>
    </DialogFrame>
  );
}

export function SuggestionPreview({ s }: { s: SuggestionPreviewState }) {
  return (
    <Ctx frame={s.frame} pressed={s.pressed} hover={s.hover}>
      <PreviewBody s={s} />
    </Ctx>
  );
}

export function SuggestionPreviewCard({ s }: { s: SuggestionPreviewState }) {
  return (
    <Ctx frame={s.frame} pressed={s.pressed} hover={s.hover}>
      <div className="bg-white p-5 font-sans">
        <PreviewParts s={s} />
      </div>
    </Ctx>
  );
}

export function SuggestionBlockCard({ s }: { s: SuggestionBlockState }) {
  return (
    <div className="bg-white px-2 py-0.5" style={{ display: 'flow-root' }}>
      <SuggestionBlock s={s} />
    </div>
  );
}
