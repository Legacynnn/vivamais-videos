import { Desktop, Headline, Scene, Screen, deskPlace } from '..';

export const DESKTOP_FRAMES = 90;
export const DESK_16_9 = deskPlace(960, 622, 0.88);

export function TelasDesktop() {
  return (
    <Scene ground="tile">
      <Headline text="Veja o painel da empresa" accent="painel" from={4} />
      <Desktop place={DESK_16_9}>
        <Screen id="painel-empresa--default" />
      </Desktop>
    </Scene>
  );
}
