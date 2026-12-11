import { AbsoluteFill, Sequence } from 'remotion';
import { COLOR, Cursor, DeviceMorph, Desktop, Finger, Headline, Tablet, tabletPlace, PANES, Phone, Scene, SceneSeries, Screen, center, deskPlace, phonePlace, pointOn, shotRect, type Place, type Rect } from '..';
import { DeskDialog } from './desk-dialog';
import { DeskSwap, DeskSwapSeries } from './desk-swap';
import { PhoneSheet, sheetY } from './phone-sheet';
import { ScrollSwap } from './scroll-swap';
import { StackPush } from './stack-push';
import { StateSwap } from './state-swap';
import { ToastIn } from './toast-in';
import { TypeReveal } from './type-reveal';

export const PHONE_AT = phonePlace(540, 950, 1.3);
export const DESK_AT = deskPlace(540, 950, 0.675);

const tap = (place: Place, r: Rect) => {
  const c = center(r);
  return pointOn(place, c.x, c.y);
};

export const DEMO = {
  type: { frames: 120, tap: 30, from: 32, cpf: 0.83 },
  lines: { frames: 110, tap: 28, from: 30, cpf: 1 },
  scroll: { frames: 120, from: 24, dur: 60 },
  scrollDesk: { frames: 96, from: 24, dur: 36 },
  sheet: { frames: 130, open: 24, close: 84 },
  dialog: { frames: 100, at: 40 },
  toast: { frames: 110, from: 20, to: 80 },
  toastWeb: { frames: 120, first: 20, second: 56 },
  state: { frames: 130, a: 44, b: 92 },
  url: { frames: 90 },
  tablet: { frames: 100, from: 24, duration: 36 },
  deskSwap: { frames: 120, first: 28, second: 72 },
  whip: { scene: 58, t: 14 },
  push: { a: 120, b: 100, t: 20, push: 30, pop: 80, replace: 30 },
};

export const TITLE_TEXT = 'Encarregado grita com a equipe à noite';
export const REPLY_TEXT = 'Aconteceu de novo ontem, no fim do turno.';
export const COMPOSER_VALUE: Rect = { x: 30, y: 788, w: 236.8, h: 40 };
export const DESK_BODY: Rect = { x: 256, y: 108, w: 928, h: 765 };

export function DemoTypeReveal() {
  const d = DEMO.type;
  const field = shotRect('denuncia-nova--titulo', 'titulo');
  return (
    <Scene ground="tile">
      <Headline text="Digita no campo real" accent="campo real" from={4} />
      <Phone place={PHONE_AT}>
        <TypeReveal empty="denuncia-nova--inicio" filled="denuncia-nova--titulo" rect={field} text={TITLE_TEXT} from={d.from} cpf={d.cpf} />
      </Phone>
      <Finger T={d.tap} at={tap(PHONE_AT, field)} />
    </Scene>
  );
}

export function DemoTypeRevealLines() {
  const d = DEMO.lines;
  return (
    <Scene ground="tile">
      <Headline text="Duas linhas, uma de cada vez" accent="uma de cada vez" from={4} />
      <Phone place={PHONE_AT}>
        <TypeReveal empty="denuncia-detalhe--resposta" filled="denuncia-detalhe--resposta-digitada" rect={COMPOSER_VALUE} lineHeight={20} font={{ size: 16 }} text={REPLY_TEXT} from={d.from} cpf={d.cpf} />
      </Phone>
      <Finger T={d.tap} at={tap(PHONE_AT, shotRect('denuncia-detalhe--resposta', 'compositor'))} />
    </Scene>
  );
}

export function DemoScrollSwap() {
  const d = DEMO.scroll;
  return (
    <Scene ground="tile">
      <Headline text="Rola a tela de verdade" accent="de verdade" from={4} />
      <Phone place={PHONE_AT}>
        <ScrollSwap
          stops={[
            { id: 'denuncia-detalhe--resposta-topo', y: 0 },
            { id: 'denuncia-detalhe--resposta-meio', y: 450 },
            { id: 'denuncia-detalhe--resposta', y: 900 },
          ]}
          clip={shotRect('denuncia-detalhe--resposta', 'corpo')}
          from={d.from}
          dur={d.dur}
        />
      </Phone>
    </Scene>
  );
}

export function DemoScrollSwapDesk() {
  const d = DEMO.scrollDesk;
  return (
    <Scene ground="tile">
      <Headline text="Rola o corpo do diálogo" accent="diálogo" from={4} />
      <Desktop place={DESK_AT}>
        <ScrollSwap
          stops={[
            { id: 'denuncias-detalhe--andamento', y: 0 },
            { id: 'denuncias-detalhe--andamento-conversa', y: 185 },
          ]}
          clip={DESK_BODY}
          from={d.from}
          dur={d.dur}
        />
      </Desktop>
    </Scene>
  );
}

export function DemoPhoneSheet() {
  const d = DEMO.sheet;
  const usar = shotRect('denuncia-data--open', 'usar');
  return (
    <Scene ground="tile">
      <Headline text="A folha sobe por cima" accent="folha" from={4} />
      <Phone place={PHONE_AT}>
        <PhoneSheet under="denuncia-nova--local-sem-data" sheet="denuncia-data--open" after="denuncia-nova--local" from={d.open} to={d.close} footer={94} />
      </Phone>
      <Finger T={d.open} at={tap(PHONE_AT, shotRect('denuncia-nova--local-sem-data', 'data'))} />
      <Finger T={d.close} at={tap(PHONE_AT, { ...usar, y: sheetY(usar.y, undefined, 94) })} />
    </Scene>
  );
}

export function DemoDeskDialog() {
  const d = DEMO.dialog;
  const g = tap(DESK_AT, PANES['denuncias-inbox--default'].gerenciarTopo);
  return (
    <Scene ground="tile">
      <Headline text="O diálogo abre na página" accent="diálogo" from={4} />
      <Desktop place={DESK_AT}>
        <DeskDialog page="denuncias-inbox--default" dialog="denuncias-detalhe--recebida" at={d.at} />
      </Desktop>
      <Cursor
        size={1.7}
        path={[
          { t: 4, x: 1120, y: 1300 },
          { t: 30, x: g.x, y: g.y, hold: 14 },
          { t: 80, x: 1160, y: 1420 },
        ]}
        clicks={[d.at - 4]}
      />
    </Scene>
  );
}

export function DemoToastIn() {
  const d = DEMO.toast;
  return (
    <Scene ground="tile">
      <Headline text="O aviso do app desce" accent="aviso" from={4} />
      <Phone place={PHONE_AT}>
        <Screen id="denuncia-detalhe--andamento" />
        <ToastIn toasts={[{ src: 'denuncia-detalhe--andamento-toast', from: d.from, to: d.to }]} />
      </Phone>
    </Scene>
  );
}

export function DemoToastWeb() {
  const d = DEMO.toastWeb;
  return (
    <Scene ground="tile">
      <Headline text="Avisos empilham no canto" accent="empilham" from={4} />
      <Desktop place={DESK_AT}>
        <Screen id="denuncias-detalhe--resolvida" />
        <ToastIn
          toasts={[
            { src: 'denuncias-detalhe--resolvida-toast', from: d.first },
            { src: 'denuncias-detalhe--resolvida-pdf-toast', from: d.second, rect: { x: 1060, y: 829, w: 356, h: 47 }, stackTop: 816.2 },
          ]}
        />
      </Desktop>
    </Scene>
  );
}

export function DemoStateSwap() {
  const d = DEMO.state;
  return (
    <Scene ground="tile">
      <Headline text="O chip marca na hora" accent="na hora" from={4} />
      <Phone place={PHONE_AT}>
        <StateSwap a="denuncia-nova--titulo" steps={[{ at: d.a, id: 'denuncia-nova--tipo' }, { at: d.b, id: 'denuncia-nova--preenchida' }]} />
      </Phone>
      <Finger T={d.a} at={tap(PHONE_AT, shotRect('denuncia-nova--tipo', 'assedio'))} />
      <Finger T={d.b} at={tap(PHONE_AT, shotRect('denuncia-nova--preenchida', 'alta'))} />
    </Scene>
  );
}

export function DemoPhoneUrl() {
  return (
    <Scene ground="tile">
      <Headline text="A página no navegador" accent="navegador" from={4} />
      <Phone place={PHONE_AT} url="app.vivamais.ai/canal-denuncias/horizonte-etica">
        <Screen id="canal-publico-movel--form" />
      </Phone>
    </Scene>
  );
}

function WhipDesk() {
  return (
    <Scene ground="tile">
      <Headline text="A empresa responde" accent="empresa" from={4} to={DEMO.whip.scene - DEMO.whip.t - 8} />
      <Desktop place={DESK_AT}>
        <Screen id="denuncias-detalhe--andamento-conversa" />
      </Desktop>
    </Scene>
  );
}

function WhipPhone() {
  return (
    <Scene ground="tile">
      <Headline text="A resposta chega no app" accent="no app" from={DEMO.whip.t} />
      <Phone place={PHONE_AT}>
        <Screen id="denuncia-detalhe--resposta-topo" />
      </Phone>
    </Scene>
  );
}

export const whipFrames = 2 * DEMO.whip.scene - DEMO.whip.t;

export function DemoWhipRight() {
  return (
    <AbsoluteFill style={{ background: COLOR.tile }}>
      <SceneSeries
        transition="whipPan"
        options={{ direction: 'right', blur: 10 }}
        scenes={[
          { frames: DEMO.whip.scene, node: <WhipDesk /> },
          { frames: DEMO.whip.scene, node: <WhipPhone /> },
        ]}
      />
    </AbsoluteFill>
  );
}

function PushScene() {
  const d = DEMO.push;
  return (
    <Scene ground="tile">
      <Headline text="Empilha como o app" accent="como o app" from={4} to={d.a - d.t - 8} />
      <Phone place={PHONE_AT}>
        <StackPushChain />
      </Phone>
      <Finger T={d.push} at={tap(PHONE_AT, shotRect('denuncia-canal--default', 'nova'))} />
      <Finger T={d.pop} at={pointOn(PHONE_AT, 37, 85)} />
    </Scene>
  );
}

function StackPushChain() {
  const d = DEMO.push;
  return (
    <>
      <Sequence from={0} durationInFrames={d.pop} layout="none">
        <StackPush from="denuncia-canal--default" to="denuncia-nova--inicio" at={d.push} />
      </Sequence>
      <Sequence from={d.pop} layout="none">
        <StackPush from="denuncia-nova--inicio" to="denuncia-canal--default" at={0} back />
      </Sequence>
    </>
  );
}

function ReplaceScene() {
  const d = DEMO.push;
  return (
    <Scene ground="tile">
      <Headline text="Enviada, abre o detalhe" accent="detalhe" from={d.t} />
      <Phone place={PHONE_AT}>
        <StackPush from="denuncia-nova--provas-enviando" to="denuncia-detalhe--recebida" at={d.replace} />
      </Phone>
    </Scene>
  );
}

export const pushFrames = DEMO.push.a + DEMO.push.b - DEMO.push.t;

export function DemoStackPush() {
  const d = DEMO.push;
  return (
    <AbsoluteFill style={{ background: COLOR.tile }}>
      <SceneSeries
        transition="focusPull"
        scenes={[
          { frames: d.a, node: <PushScene /> },
          { frames: d.b, node: <ReplaceScene /> },
        ]}
      />
    </AbsoluteFill>
  );
}

export const TABLET_AT = tabletPlace(540, 950, 0.68);

export function DemoTablet() {
  const d = DEMO.tablet;
  return (
    <Scene ground="tile">
      <Headline text="Celular vira tablet" accent="tablet" from={4} to={d.from - 8} />
      <Headline text="A tela web cabe inteira" accent="web" from={d.from + d.duration - 4} />
      <DeviceMorph to="tablet" phoneScreen="doctor-agenda--list" deskScreen="doctor-web-home--default" from={d.from} duration={d.duration} />
    </Scene>
  );
}

export function DemoTabletStatic() {
  return (
    <Scene ground="tile">
      <Tablet place={TABLET_AT}>
        <Screen id="doctor-web-home--default" />
      </Tablet>
    </Scene>
  );
}

export function DemoDeskSwap() {
  const d = DEMO.deskSwap;
  return (
    <Scene ground="tile">
      <Headline text="Troca a página, a casca fica" accent="casca" from={4} />
      <Tablet place={TABLET_AT}>
        <DeskSwapSeries
          a="painel-empresa--default"
          left={256}
          steps={[
            { at: d.first, id: 'relatorios--default' },
            { at: d.second, id: 'painel-empresa--default' },
          ]}
        />
      </Tablet>
    </Scene>
  );
}

export function DemoDeskSwapSingle() {
  return (
    <Scene ground="tile">
      <Tablet place={TABLET_AT}>
        <DeskSwap from="painel-empresa--default" to="relatorios--default" at={20} left={256} />
      </Tablet>
    </Scene>
  );
}
