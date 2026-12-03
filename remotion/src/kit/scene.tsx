import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile } from 'remotion';
import { COLOR, FONT, FORMATS, type FormatId } from './tokens';

const FACES = [
  { family: 'Space Grotesk', weight: 500, file: 'SpaceGrotesk-Medium.ttf' },
  { family: 'DM Sans', weight: 400, file: 'DMSans-Regular.ttf' },
  { family: 'DM Sans', weight: 500, file: 'DMSans-Medium.ttf' },
] as const;

const css = () =>
  FACES.map((f) => `@font-face{font-family:'${f.family}';font-weight:${f.weight};font-style:normal;src:url('${staticFile(`kit/fonts/${f.file}`)}') format('truetype');font-display:block}`).join('');

export function BrandFonts() {
  const [handle] = useState(() => delayRender('kit fonts'));
  useEffect(() => {
    Promise.all(FACES.map((f) => document.fonts.load(`${f.weight} 32px '${f.family}'`)))
      .then(() => document.fonts.ready)
      .catch(() => undefined)
      .finally(() => continueRender(handle));
  }, [handle]);
  return <style>{css()}</style>;
}

export type GroundId = 'tile' | 'white' | 'mesh';

const GROUNDS: Record<GroundId, CSSProperties> = {
  tile: { background: COLOR.tile },
  white: { background: COLOR.white },
  mesh: {
    background: `radial-gradient(60% 55% at 92% 4%, ${COLOR.violet200}99 0%, transparent 70%), radial-gradient(60% 60% at 4% 100%, ${COLOR.azure300}55 0%, transparent 70%), linear-gradient(180deg, ${COLOR.violet50} 0%, ${COLOR.white} 100%)`,
  },
};

export function Ground({ id = 'tile' }: { id?: GroundId }) {
  return <AbsoluteFill style={GROUNDS[id]} />;
}

export function Scene({ ground = 'tile', format, children }: { ground?: GroundId; format?: FormatId; children?: ReactNode }) {
  const f = format ? FORMATS[format] : null;
  return (
    <AbsoluteFill style={{ fontFamily: FONT.body, color: COLOR.ink900, ...(f ? { width: f.w, height: f.h } : {}) }}>
      <BrandFonts />
      <Ground id={ground} />
      {children}
    </AbsoluteFill>
  );
}
