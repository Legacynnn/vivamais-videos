import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import '../../gen/site.css';
import '../../jornada/kit/freeze.css';
import { Sala } from '../../jornada/ports/Sala';
import { baseSala, type SalaState } from '../../jornada/ports/salaState';
export const WEB_W = 1024;
export const WEB_H = 640;
import {
  SUGGESTION_BLOCK_SAMPLE,
  SUGGESTION_PREVIEW_SAMPLE,
  SuggestionBlock,
  SuggestionPreview,
  type SuggestionBlockState,
  type SuggestionPreviewState,
} from './WebSuggestion';

export type WebSalaState = {
  sala: SalaState;
  suggestion: SuggestionBlockState | null;
  preview: SuggestionPreviewState | null;
};

export const WEB_SALA_SAMPLE: WebSalaState = {
  sala: baseSala(0),
  suggestion: SUGGESTION_BLOCK_SAMPLE,
  preview: { ...SUGGESTION_PREVIEW_SAMPLE, open: 0 },
};

export function WebSala({ s }: { s: WebSalaState }) {
  const root = useRef<HTMLDivElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const section = root.current?.querySelector<HTMLElement>('[data-part="section-orientacoes"]') ?? null;
    if (section) {
      section.setAttribute('data-pane', 'orientacoes');
      section.setAttribute('data-lift', 'l7-orientacoes');
      section.style.borderRadius = '8px';
    }
    const slot = section ? (section.children[1] as HTMLElement | undefined) ?? null : null;
    if (slot !== host) setHost(slot);
  });

  return (
    <div ref={root} style={{ position: 'relative', width: WEB_W, height: WEB_H }}>
      <Sala size={{ w: WEB_W, h: WEB_H }} state={{ ...s.sala, modal: null, record: { ...s.sala.record, suggestion: null } }} />
      {host && s.suggestion ? createPortal(<SuggestionBlock s={s.suggestion} />, host) : null}
      {s.preview && s.preview.open > 0 ? (
        <div style={{ position: 'absolute', inset: 0, zIndex: 60 }}>
          <SuggestionPreview s={s.preview} />
        </div>
      ) : null}
    </div>
  );
}
