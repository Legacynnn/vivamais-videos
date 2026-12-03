import { Camera, Desktop, Headline, PANES, PANE_RADIUS, Scene, Screen, toCanvas, type CameraKey } from '..';
import { DESK_16_9 } from './telas-desktop';

export const CAMERA_FRAMES = 150;

const chart = toCanvas(PANES['painel-empresa--default'].chart, DESK_16_9);

export const CAMERA_KEYS: CameraKey[] = [{ at: 0 }, { at: 36, focus: chart, radius: PANE_RADIUS * DESK_16_9.k }, { at: 100 }];

export function MovCamera() {
  return (
    <Scene ground="tile">
      <Camera keys={CAMERA_KEYS}>
        <Desktop place={DESK_16_9}>
          <Screen id="painel-empresa--default" />
        </Desktop>
      </Camera>
      <Headline text="Acompanhe as consultas por mês" accent="consultas" from={4} to={30} />
    </Scene>
  );
}
