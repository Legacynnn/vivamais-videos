import { AbsoluteFill, useVideoConfig } from 'remotion';
import { COLOR, FONT, Scene, type GroundId } from '@/kit';
import { LAYOUT, formatOf, type FilmLayout } from '../layout';
import { FEATURES, HOOK, headlinesOf, sceneOf, type SceneId } from '../timeline';

export const GROUND: Record<SceneId, GroundId> = {
  gancho: 'tile',
  painel: 'tile',
  'ia-agenda': 'mesh',
  chega: 'tile',
  paciente: 'tile',
  prontuario: 'tile',
  respiro: 'white',
  fim: 'white',
};

export const HANDOFF = {
  gancho: 'doctor-web-home--default',
  painel: 'doctor-web-models--default',
  'ia-agenda': 'doctor-profile--camila-slot',
  chega: 'doctor-web-patient--resumo',
  paciente: 'doctor-web-patient--historico',
  prontuario: 'doctor-web-room--ia',
  respiro: 'footage/painel-medico/f2.mp4',
  fim: 'lockup + vivamais.ai/medicos',
} as const satisfies Record<SceneId, string>;

export function useFilm(): FilmLayout {
  const { width, height } = useVideoConfig();
  return LAYOUT[formatOf(width, height)];
}

const linesOf = (id: SceneId): string[] => {
  if (id === 'gancho') return [HOOK.text];
  if (id === FEATURES.scene) return [FEATURES.items.map((i) => i.label).join(' · ')];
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
          {scene?.frames} f · {film.id} · fim em {HANDOFF[id]}
        </div>
      </AbsoluteFill>
    </Scene>
  );
}
