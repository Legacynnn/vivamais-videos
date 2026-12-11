import { AbsoluteFill, useVideoConfig } from 'remotion';
import { EffectGround } from '../effects/effect-ground';
import { TrackGround } from '../effects/ground-track';
import { Scene } from '../scene';
import { Screen } from '../screen';
import { shotSize } from '../shots';
import { AppOn } from './app-on';
import { DeskWide } from './desk-wide';
import { tabletPlace } from '../devices';
import { FootageDive, footagePoint } from './footage-dive';
import { HookLine } from './hook-line';
import { LogoOpen } from './logo-open';
import { MarkOpen } from './mark-open';
import { MidTap } from './mid-tap';
import { PhotoDive } from './photo-dive';
import { ScreenStack } from './screen-stack';
import { SplitPair } from './split-pair';
import { WordWindow } from './word-window';

export const DemoAppOn = () => (
  <Scene ground="tile">
    <AppOn screen="client-home--default" text="Busque a especialidade" accent="especialidade" tap={{ x: 200, y: 285, T: 46 }} />
  </Scene>
);

export const DemoHookLine = () => (
  <Scene ground="tile">
    <HookLine text="Médico em minutos" accent="minutos" screen="client-home--default" />
  </Scene>
);

export const DemoMidTap = () => (
  <Scene ground="tile">
    <MidTap screen="client-home--default" next="search-results--cardio" target={{ x: 200, y: 285 }} text="Toque na busca" accent="busca" />
  </Scene>
);

export const DemoPhotoDive = () => (
  <Scene ground="tile">
    <PhotoDive screen="client-home--default" text="Abra o app e busque" accent="busque" />
  </Scene>
);

export const DemoScreenStack = () => (
  <Scene ground="tile">
    <ScreenStack screen="client-home--default" text="Tudo em um só lugar" accent="um só lugar" />
  </Scene>
);

export const DemoWordWindow = () => (
  <Scene ground="tile">
    <WordWindow word="Consulta" screen="client-home--default" focus={165} text="Consulta online, sem fila" accent="sem fila" />
  </Scene>
);

export const DemoDeskWide = () => (
  <Scene ground="tile">
    <DeskWide screen="doctor-web-home--default" text="Seu dia no consultório" accent="consultório" />
  </Scene>
);

export const DemoSplitPair = () => (
  <Scene ground="tile">
    <SplitPair text="Paciente e médico, na mesma plataforma" accent="mesma plataforma" />
  </Scene>
);

export const DemoMarkOpen = ({ free }: { free?: boolean }) =>
  free ? (
    <Scene ground="tile">
      <EffectGround id="fundo-halo-claro" drift={0} />
      <MarkOpen from={76}>
        <DemoFreePage id="denuncia-perfil--default" ground="fundo-nevoa-lilas" />
      </MarkOpen>
    </Scene>
  ) : (
    <Scene ground="mesh">
      <MarkOpen screen="client-home--default" text="Saúde ao seu alcance" accent="alcance" />
    </Scene>
  );

export function DemoFreePage({ id, ground, top = 404, width }: { id: string; ground: string; top?: number; width?: number }) {
  const frame = useVideoConfig();
  const size = shotSize(id);
  const k = width ? width / size.w : (frame.height - 40 - top) / size.h;
  return (
    <AbsoluteFill>
      <TrackGround id={ground} />
      <div style={{ position: 'absolute', left: frame.width / 2 - (size.w * k) / 2, top, width: size.w * k, height: Math.min(size.h * k, frame.height - 40 - top), borderRadius: 40, overflow: 'hidden', boxShadow: '0 40px 80px rgba(34,8,74,.14), 0 8px 24px rgba(34,8,74,.08)' }}>
        <div style={{ transform: `scale(${k})`, transformOrigin: '0 0', width: size.w, height: size.h }}>
          <Screen id={id} style={{ height: size.h }} />
        </div>
      </div>
    </AbsoluteFill>
  );
}

export const DemoLogoOpen = ({ lines = ['Denunciar é difícil', 'quando o seu nome vai junto.'], accent = 'seu nome' }: { lines?: [string, string]; accent?: string }) => (
  <Scene ground="tile">
    <EffectGround id="fundo-halo-claro" drift={0} />
    <LogoOpen lines={lines} accent={accent}>
      <DemoFreePage id="denuncia-perfil--default" ground="fundo-nevoa-lilas" />
    </LogoOpen>
  </Scene>
);

const F1 = { frame: { x: 0, y: 0, w: 1080, h: 1920 }, window: { x: 0, y: 0, w: 1080, h: 1920 } };
const F1_CARD = { frame: { x: 273, y: 186, w: 660, h: 825 }, window: { x: 0, y: 285, w: 1080, h: 1350 } };
const F1_POINT = [0.5, 0.7] as const;

export const DemoFootageDive = () => {
  const { width, height } = useVideoConfig();
  const wide = width > height;
  const shot = wide ? { ...F1_CARD, radius: 32 } : { ...F1, radius: 0 };
  const point = footagePoint(shot.frame, shot.window, [1080, 1920], F1_POINT, [width, height]);
  return (
    <Scene ground={wide ? 'white' : 'tile'}>
      <FootageDive {...shot} poster="footage/painel-medico/f1.jpg" push={{ to: 1.05, point }} tapAt={48} point={point} place={wide ? tabletPlace(603, 598, 0.74) : tabletPlace(540, 770, 0.66)} screen="doctor-web-home--default" text="Seu dia abre em um toque" accent="um toque" textFrom={0} />
    </Scene>
  );
};
