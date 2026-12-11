import { Defocus, Finger, Headline, Phone, Pop, Scene, StackPush, pointOn, shotRect } from '@/kit';
import { headlinesOf } from '../timeline';
import { GROUND, useFilm } from './shared';

const CHAT = 'ai-chat--agendar';
const PROFILE = 'doctor-profile--camila-slot';
const TAP = 144;
const PUSH_AT = 144;
const POP_A = { from: 30, to: 58 };
const POP_B = { from: 72, to: 116 };

export function IaAgenda() {
  const film = useFilm();
  const wide = film.id === '16:9';
  const rPergunta = shotRect(CHAT, 'pergunta');
  const rCartao = shotRect(CHAT, 'cartao');
  const rHorario = shotRect(CHAT, 'horario');
  const target = pointOn(film.phone, rHorario.x + rHorario.w / 2, rHorario.y + rHorario.h / 2);

  const fit = (r: typeof rPergunta, side: 'below' | 'above', tall: boolean) => {
    if (!wide) return tall ? { scale: 1.8, y: 420, dx: 0 } : { scale: 2.2, side, dx: 0, y: undefined };
    const scale = film.zone.w / (r.w * film.phone.k);
    const cw = r.w * film.phone.k * scale;
    const ch = r.h * film.phone.k * scale;
    const tx = film.zone.x + (film.zone.w - cw) / 2;
    return { scale, dx: tx - (film.w - cw) / 2, y: film.zone.y + (film.zone.h - ch) / 2, side };
  };
  const a = fit(rPergunta, 'below', false);
  const b = fit(rCartao, 'below', true);

  return (
    <Scene ground={GROUND['ia-agenda']}>
      {headlinesOf('ia-agenda').map((h) => (
        <Headline key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to} />
      ))}
      <Defocus from={POP_A.from} to={POP_A.to} blur={6} scale={0.98}>
        <Defocus from={POP_B.from} to={POP_B.to} blur={6} scale={0.98}>
          <Phone place={film.phone}>
            <StackPush from={CHAT} to={PROFILE} at={PUSH_AT} />
          </Phone>
        </Defocus>
      </Defocus>
      <Pop place={film.phone} shot={CHAT} rect={rPergunta} from={POP_A.from} to={POP_A.to} scale={a.scale} side="below" dx={a.dx} y={a.y} />
      <Pop place={film.phone} shot={CHAT} rect={rCartao} from={POP_B.from} to={POP_B.to} scale={b.scale} side="below" dx={b.dx} y={b.y} />
      <Finger T={TAP} at={target} size={film.finger} />
    </Scene>
  );
}
