import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  COLOR,
  Caption,
  DUR,
  EASE,
  FONT,
  Finger,
  Headline,
  PANES,
  PANE_RADIUS,
  PHONE,
  PageSwap,
  Phone,
  Pop,
  Scene,
  Screen,
  center,
  phonePlace,
  pointOn,
  ramp,
  shotRect,
  toCanvas,
  type CameraKey,
} from '..';
import { Confetti } from './confetti';
import { Defocus } from './defocus';
import { EffectGround, groundById } from './effect-ground';
import { GlassSheen } from './glass-sheen';
import { GroundTrack, groundAt, type GroundStep } from './ground-track';
import { Grain } from './grain';
import { MotionBlur } from './motion-blur';
import { Parallax } from './parallax';
import { DeviceScreen, useDemoDevice } from './shared';
import { StageFrame } from './stage-frame';
import { UnderlinedHeadline } from './underline-draw';

export function DemoGround({ id = 'fundo-nevoa-lilas' }: { id?: string }) {
  const d = useDemoDevice();
  const c = center(shotRect('client-home--default', 'search'));
  return (
    <Scene ground="tile">
      <EffectGround id={id} fade={12} />
      <Headline text="Busque a especialidade" accent="especialidade" from={6} />
      <DeviceScreen device={d} />
      {d.kind === 'phone' ? <Finger T={64} at={pointOn(d.place, c.x, c.y)} /> : null}
    </Scene>
  );
}

const GALLERY = ['fundo-halo-claro', 'fundo-nevoa-lilas', 'fundo-areia-lilas', 'fundo-pontilhado-claro', 'fundo-pauta-clara', 'fundo-simbolo-suave', 'fundo-ondas-claras', 'fundo-dither-lavanda', 'fundo-luz-da-manha'];

export function DemoGroundGallery() {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cols = width > height ? 3 : 2;
  const ids = width > height ? GALLERY : GALLERY.slice(0, 8);
  const rows = Math.ceil(ids.length / cols);
  const pad = 56;
  const gap = 24;
  const tw = (width - pad * 2 - gap * (cols - 1)) / cols;
  const th = (height - pad * 2 - gap * (rows - 1)) / rows;
  return (
    <AbsoluteFill style={{ background: COLOR.tile }}>
      {ids.map((id, i) => {
        const fx = groundById(id);
        const p = ramp(frame, 4 + i * 3, 22 + i * 3, EASE.out);
        return (
          <div
            key={id}
            style={{
              position: 'absolute',
              left: pad + (i % cols) * (tw + gap),
              top: pad + Math.floor(i / cols) * (th + gap),
              width: tw,
              height: th,
              borderRadius: 28,
              overflow: 'hidden',
              opacity: p,
              transform: `translateY(${((1 - p) * 18).toFixed(1)}px)`,
              boxShadow: `0 0 0 1.5px ${COLOR.ink100}`,
            }}
          >
            <EffectGround id={id} drift={0.4} />
            <div style={{ position: 'absolute', left: 20, bottom: 20, padding: '8px 18px', borderRadius: 999, background: COLOR.white, fontFamily: FONT.body, fontWeight: 500, fontSize: 24, color: COLOR.ink900 }}>{fx?.name}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

const TRACK: GroundStep[] = [
  { at: 0, id: 'fundo-halo-claro', fade: 0 },
  { at: 36, id: 'fundo-nevoa-lilas', fade: 0 },
  { at: 72, id: 'fundo-pauta-clara', fade: 8 },
  { at: 108, id: 'fundo-simbolo-suave', fade: 6 },
];

export function DemoGroundTrack({ steps = TRACK }: { steps?: GroundStep[] }) {
  const frame = useCurrentFrame();
  const now = groundAt(steps, frame);
  return (
    <Scene ground="tile">
      <GroundTrack steps={steps} />
      <div style={{ position: 'absolute', left: 88, bottom: 460, padding: '14px 28px', borderRadius: 999, background: COLOR.white, fontFamily: FONT.body, fontWeight: 500, fontSize: 34, color: COLOR.ink900 }}>{groundById(now.id)?.name ?? now.id}</div>
    </Scene>
  );
}

export function DemoGrain() {
  const d = useDemoDevice();
  return (
    <Scene ground="mesh">
      <Headline text="Responda as renovações" accent="renovações" from={4} />
      <DeviceScreen device={d} phone="doctor-renewals--default" />
      <Grain opacity={0.05} />
    </Scene>
  );
}

export function DemoSheen() {
  const d = useDemoDevice();
  return (
    <Scene ground="tile">
      <Headline text="Tudo no seu celular" accent="celular" from={4} />
      <DeviceScreen device={d} />
      <GlassSheen place={d.place} device={d.kind} at={40} dur={28} />
    </Scene>
  );
}

const PLAN_CARD = { x: 16, y: 693, w: 370, h: 80 };

export function DemoDefocus() {
  const d = useDemoDevice();
  const phone = d.kind === 'phone';
  const rect = phone ? PLAN_CARD : PANES['agendamentos--medicos'].horario;
  const shot = phone ? 'client-home--default' : 'agendamentos--medicos';
  const c = center(rect);
  const from = 34;
  const to = 96;
  return (
    <Scene ground="tile">
      <Headline text={phone ? 'Seu plano mostra os detalhes' : 'Escolha o horário do médico'} accent={phone ? 'detalhes' : 'horário'} from={4} />
      <Defocus from={from} to={to} blur={6} scale={0.97}>
        <DeviceScreen device={d} desk="agendamentos--medicos" />
      </Defocus>
      <Pop place={d.place} shot={shot} rect={rect} from={from} to={to} scale={phone ? 1.6 : 4.5} side={phone ? 'above' : 'below'} radius={phone ? 20 : 10} />
      {phone ? <Finger T={from - 4} at={pointOn(d.place, c.x, c.y)} /> : null}
    </Scene>
  );
}

function Slide({ dist }: { dist: number }) {
  const frame = useCurrentFrame();
  const d = useDemoDevice();
  const inP = ramp(frame, 0, 16, EASE.out);
  const outP = ramp(frame, 92, 108, EASE.in);
  const x = dist * (1 - inP) - dist * outP;
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `translateX(${x.toFixed(2)}px)` }}>
      <DeviceScreen device={d} />
    </div>
  );
}

export function DemoMotionBlur() {
  const { width } = useVideoConfig();
  return (
    <Scene ground="tile">
      <Headline text="Veja o horário e confirme" accent="confirme" from={18} to={84} />
      <MotionBlur windows={[[0, 20], [90, 110]]} samples={14} shutter={0.5}>
        <Slide dist={width * 0.9} />
      </MotionBlur>
    </Scene>
  );
}

export function DemoConfetti() {
  const { width, height } = useVideoConfig();
  const land = width > height;
  const place = land ? phonePlace(960, 610, 0.9) : width / height > 0.7 ? phonePlace(540, 790, 1.1) : phonePlace(540, 950, 1.3);
  const pay = center(shotRect('plantao-checkout--default', 'pagar'));
  const AT = 46;
  const swapDone = AT + DUR.swapOut + 2 + DUR.swapIn;
  return (
    <Scene ground="tile">
      <Headline text="Pagamento aprovado" accent="aprovado" from={swapDone - 4} />
      <Phone place={place}>
        <PageSwap from="plantao-checkout--default" to="plantao-success--default" at={AT} />
      </Phone>
      <Finger T={AT - 2} at={pointOn(place, pay.x, pay.y)} />
      <Confetti at={{ x: width / 2, y: place.oy + PHONE.h * place.k * 0.36 }} from={swapDone} count={80} power={2100} gravity={2200} drag={2.6} spread={150} />
    </Scene>
  );
}

export function DemoUnderline() {
  const { height } = useVideoConfig();
  const mid = height / 2 - 120;
  return (
    <Scene ground="mesh">
      <UnderlinedHeadline before="Consulta " word="sem fila" from={6} to={70} y={mid} style="sublinhado" />
      <Caption text="Escolha o horário e entre na chamada." from={30} to={70} y={mid + 150} />
      <UnderlinedHeadline before="Receita digital em " word="segundos" from={96} y={mid} style="circulo" />
    </Scene>
  );
}

export function DemoParallax() {
  const d = useDemoDevice();
  const phone = d.kind === 'phone';
  const focus = phone
    ? toCanvas({ x: 0, y: 0, w: PHONE.w, h: PHONE.h }, d.place)
    : toCanvas(PANES['agendamentos--medicos'].lista, d.place);
  const radius = phone ? PHONE.radius * d.place.k : PANE_RADIUS * d.place.k;
  const keys: CameraKey[] = [{ at: 0 }, { at: 30, dur: 34, focus, radius }, { at: 110, dur: 28 }];
  return (
    <Scene ground="tile">
      <Parallax
        keys={keys}
        layers={[
          { depth: 0.14, node: <EffectGround id="fundo-pontilhado-claro" drift={0} /> },
          {
            depth: 1,
            node: <DeviceScreen device={d} desk="agendamentos--medicos" />,
          },
        ]}
      />
      <Headline text={phone ? 'Cada tela em foco' : 'Escolha o horário do médico'} accent={phone ? 'foco' : 'horário'} from={4} to={26} />
    </Scene>
  );
}


export function DemoStageFrame() {
  const d = useDemoDevice();
  return (
    <Scene ground="white">
      <Headline text="Palco emoldurado" accent="emoldurado" from={4} />
      <DeviceScreen device={d} />
      <StageFrame tone="violet100" />
    </Scene>
  );
}
