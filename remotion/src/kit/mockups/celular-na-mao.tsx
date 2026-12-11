import { Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EASE, ramp } from '../tokens';
import { MockScene, resolveSource, useLayout, type MockProps } from './shared';
import { PHOTO_SCREENS, ScreenOnFootage, pushInTrack, type PhotoScreenId } from './screen-on-footage';

export const CELULAR_NA_MAO_FRAMES = 210;

export type CelularNaMaoProps = MockProps & { photo?: PhotoScreenId };

export function CelularNaMao(p: CelularNaMaoProps) {
  const l = useLayout();
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const ph = PHOTO_SCREENS[p.photo ?? 'mao-pos-consulta'];
  const source = resolveSource(p, { kind: 'clip', id: 'flow-agendar-horario', from: 26 }, 26);
  const about: [number, number] = [894, 1116];
  const track = pushInTrack(ph.quad, ph.size, CELULAR_NA_MAO_FRAMES, fps, about, 1.05, EASE.inOut);
  const contain = l.kind === 'h';
  return (
    <MockScene ground={p.ground ?? 'tile'}>
      <div style={{ position: 'absolute', inset: 0, opacity: ramp(frame, 0, 20, EASE.out) }}>
        <ScreenOnFootage
          size={ph.size}
          footage={{ kind: 'image', src: ph.photo, zoomAbout: about, zoomEnd: 1.05, ease: EASE.inOut }}
          quad={track}
          content={source}
          radius={ph.radius}
          mask={ph.mask}
          fit={contain ? 'contain' : 'cover'}
          focus={about}
          lit={ramp(frame, 14, 30, EASE.out)}
          frames={CELULAR_NA_MAO_FRAMES}
          backdrop={
            contain ? (
              <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
                <Img src={staticFile(ph.photo)} style={{ position: 'absolute', left: -60, top: -60, width: ph.size.w * 3, height: ph.size.h * 3, maxWidth: 'none', filter: 'blur(40px)' }} />
              </div>
            ) : null
          }
        />
      </div>
    </MockScene>
  );
}
