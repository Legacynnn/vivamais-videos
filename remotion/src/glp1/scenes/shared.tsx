import { AbsoluteFill, useVideoConfig } from 'remotion';
import { COLOR, FONT, Scene, type GroundId } from '@/kit';
import { LAYOUT, formatOf, type FilmLayout } from '../layout';
import { CLOSE, HOOK, PHARMACY, PLANS, ROW, headlinesOf, sceneOf, type SceneId } from '../timeline';

export const GROUND: Record<SceneId, GroundId> = {
  gancho: 'white',
  planos: 'white',
  medicos: 'white',
  perguntas: 'white',
  perfil: 'white',
  farmacia: 'white',
  cuidado: 'white',
  fim: 'white',
};

export const HANDOFF = {
  gancho: 'palco só com o painel da foto; frases fora',
  planos: 'cartão Premium violeta no centro do palco',
  medicos: 'fileira de médicos acelerando para a esquerda',
  perguntas: 'celular com glp1-quiz--objetivo-marcado',
  perfil: 'celular com glp1-quiz--perfil, Pop recolhido',
  farmacia: 'número e esteira fora, palco vazio',
  cuidado: 'painel da filmagem, título fora',
  fim: 'lockup + frase + vivamais.ai/glp1',
} as const satisfies Record<SceneId, string>;

export function useFilm(): FilmLayout {
  const { width, height } = useVideoConfig();
  return LAYOUT[formatOf(width, height)];
}

export function Moldura({ tone = COLOR.violet100 }: { tone?: string }) {
  const film = useFilm();
  const { inset, radius } = film.frame;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 200 }}>
      <div style={{ position: 'absolute', left: inset, top: inset, right: inset, bottom: inset, borderRadius: radius, boxShadow: `0 0 0 ${Math.max(film.w, film.h)}px ${tone}` }} />
    </AbsoluteFill>
  );
}

const linesOf = (id: SceneId): string[] => {
  if (id === 'gancho') return HOOK.map((h) => h.text);
  if (id === 'planos') return [...headlinesOf(id).map((h) => h.text), PLANS.map((p) => p.name).join(' → ')];
  if (id === 'medicos') return [...headlinesOf(id).map((h) => h.text), ROW.chip.text];
  if (id === 'farmacia') return [`${PHARMACY.number.prefix}${PHARMACY.number.value}${PHARMACY.number.suffix} ${PHARMACY.number.label}`, PHARMACY.number.detail];
  if (id === 'fim') return [CLOSE.lines.join(' '), CLOSE.url];
  return headlinesOf(id).map((h) => h.text);
};

export function Placeholder({ id }: { id: SceneId }) {
  const film = useFilm();
  const scene = sceneOf(id);
  return (
    <Scene ground={GROUND[id]}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 24, padding: 88, textAlign: 'center' }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: 56, letterSpacing: '-0.035em', color: COLOR.ink900 }}>
          {String(scene?.n ?? 0).padStart(2, '0')} · {id}
        </div>
        {linesOf(id).map((l) => (
          <div key={l} style={{ fontSize: 36, color: COLOR.ink600 }}>
            {l}
          </div>
        ))}
        <div style={{ fontSize: 28, color: COLOR.ink500 }}>
          {scene?.frames} f · {film.id} · fim em: {HANDOFF[id]}
        </div>
      </AbsoluteFill>
    </Scene>
  );
}
