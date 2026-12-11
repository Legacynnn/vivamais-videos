import { AbsoluteFill, Freeze, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLOR, FONT, Scene, StageFrame, type GroundId } from '@/kit';
import { LAYOUT, formatOf, type FilmLayout } from '../layout';
import type { Rect } from '@/kit';
import { FootageShot } from '@/kit';
import { CLOSE, FOOTAGE, HOOK, PHARMACY, PLANS, ROW, headlinesOf, sceneOf, type SceneId } from '../timeline';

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
  const { frame } = useFilm();
  return <StageFrame inset={frame.inset} radius={frame.radius} tone={tone === COLOR.violet50 ? 'violet50' : tone === COLOR.tile ? 'tile' : 'violet100'} />;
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

function Held({ slot, frame, radius }: { slot: keyof typeof FOOTAGE; frame: Rect; radius: number }) {
  const f = useCurrentFrame();
  const spec = FOOTAGE[slot];
  return (
    <Freeze frame={Math.max(0, Math.min(f, spec.hold))}>
      <FootageShot src={spec.mode === 'video' ? spec.src : undefined} poster={spec.poster} rate={spec.rate} frame={frame} window={spec.window} source={spec.source} radius={radius} push={{ to: spec.push, over: spec.hold }} />
    </Freeze>
  );
}

export function FootagePanel({ slot, frame, offset = 0, radius = 32 }: { slot: keyof typeof FOOTAGE; frame: Rect; offset?: number; radius?: number }) {
  return (
    <Sequence from={-offset} layout="none">
      <Held slot={slot} frame={frame} radius={radius} />
    </Sequence>
  );
}
