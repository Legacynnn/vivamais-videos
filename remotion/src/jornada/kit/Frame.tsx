import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { AbsoluteFill, Sequence, continueRender, delayRender, useCurrentFrame } from 'remotion';
import '../../gen/site.css';
import './freeze.css';
import { GROUND } from './brand';
import { useFilmFrame } from './film';

export const BOX = { x: 0, y: 0, w: 1920, h: 1080 };
export const MARGIN = 48;
export const SAFE = { x: MARGIN, y: MARGIN, w: BOX.w - MARGIN * 2, h: BOX.h - MARGIN * 2 };
export const FOCUS = { x: BOX.w / 2, y: BOX.h / 2 };

export type Stage = { w: number; h: number; safe: { x: number; y: number; w: number; h: number } };

export const STAGE: Stage = { w: BOX.w, h: BOX.h, safe: SAFE };

export const StageContext = createContext<Stage>(STAGE);

export const useStage = () => useContext(StageContext);

export const fitScale = (w: number, h: number, safe = SAFE) => Math.min(safe.w / w, safe.h / h);

export function wideRect(w: number, h: number) {
  const s = fitScale(w, h);
  return { x: (BOX.w - w * s) / 2, y: (BOX.h - h * s) / 2, w: w * s, h: h * s, s };
}

const FACES = ['500 16px "DM Sans Variable"', '500 16px "Space Grotesk Variable"', '400 16px "DM Sans Variable"'];

function useFontsReady() {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('site fonts'));
  useEffect(() => {
    const done = () => {
      setReady(true);
      continueRender(handle);
    };
    Promise.all(FACES.map((face) => document.fonts.load(face)))
      .then(() => document.fonts.ready)
      .then(done)
      .catch(done);
  }, [handle]);
  return ready;
}

export function Ground({ children, background = GROUND }: { children?: ReactNode; background?: string }) {
  const ready = useFontsReady();
  return (
    <AbsoluteFill className="jornada" style={{ background }}>
      {ready ? children : null}
    </AbsoluteFill>
  );
}

export function StageBox({ children, style }: { children?: ReactNode; style?: CSSProperties }) {
  return (
    <AbsoluteFill style={style}>
      <Sequence width={BOX.w} height={BOX.h} name="Stage">
        {children}
      </Sequence>
    </AbsoluteFill>
  );
}

export function At({ f, duration, name, children }: { f: number; duration: number; name?: string; children?: ReactNode }) {
  const offset = useFilmFrame() - useCurrentFrame();
  return (
    <Sequence from={f - offset} durationInFrames={duration} width={BOX.w} height={BOX.h} name={name}>
      {children}
    </Sequence>
  );
}
