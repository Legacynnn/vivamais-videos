import { Finger, Headline, PageSwap, PANE_RADIUS, Phone, Scene, Screen, center, pointOn, shotRect, toCanvas } from '..';
import { CtaPress } from './cta-press';
import { DeviceToMark } from './device-to-mark';
import { EffectGround } from '../effects/effect-ground';
import { DemoFreePage } from '../openers/demos';
import { MarkClose } from './mark-close';
import { LoopSeam } from './loop-seam';
import { QrOutro } from './qr-outro';
import { ResultHold } from './result-hold';
import { SettleWide } from './settle-wide';
import { StatClose } from './stat-close';
import { useStage } from './layout';

export const FRAMES = { settleWide: 130, resultHold: 110, deviceToMark: 120, ctaPress: 120, loopSeam: 150, qrOutro: 100, statClose: 130, markClose: 150 };

export function DemoSettleWide() {
  const { place } = useStage();
  const focus = toCanvas(shotRect('client-home--helena', 'painel'), place);
  return (
    <Scene ground="tile">
      <SettleWide focus={focus} radius={PANE_RADIUS * place.k} from={34}>
        <Phone place={place}>
          <Screen id="client-home--helena" />
        </Phone>
      </SettleWide>
    </Scene>
  );
}

export function DemoResultHold() {
  return (
    <Scene ground="tile">
      <ResultHold from={4} />
    </Scene>
  );
}

export function DemoDeviceToMark() {
  return (
    <Scene ground="tile">
      <DeviceToMark from={20} />
    </Scene>
  );
}

export function DemoMarkClose({ lines = ['Pra que falar não custe', 'nada a quem fala.'], accent = 'nada' }: { lines?: [string, string]; accent?: string }) {
  return (
    <Scene ground="tile">
      <EffectGround id="fundo-halo-claro" drift={0} />
      <MarkClose from={24} lines={lines} accent={accent}>
        <DemoFreePage id="canal-publico-movel--enviada" ground="fundo-simbolo-suave" top={540} width={1000} />
      </MarkClose>
    </Scene>
  );
}

export function DemoCtaPress() {
  return (
    <Scene ground="mesh">
      <CtaPress headline="Fale com um médico agora" accent="agora" from={4} tapAt={40} />
    </Scene>
  );
}

export function DemoLoopSeam() {
  const { place } = useStage();
  const c = center(shotRect('client-home--default', 'search'));
  return (
    <LoopSeam duration={FRAMES.loopSeam} seam={24}>
      <Scene ground="tile">
        <Headline text="Busque a especialidade" accent="especialidade" from={-12} to={48} />
        <Headline text="Escolha o médico" accent="médico" from={96} />
        <Phone place={place}>
          <PageSwap from="client-home--default" to="search-results--cardio" at={62} />
        </Phone>
        <Finger T={60} at={pointOn(place, c.x, c.y)} />
      </Scene>
    </LoopSeam>
  );
}

export function DemoQrOutro() {
  return (
    <Scene ground="tile">
      <QrOutro from={6} />
    </Scene>
  );
}

export function DemoStatClose() {
  return (
    <Scene ground="mesh">
      <StatClose from={6} />
    </Scene>
  );
}
