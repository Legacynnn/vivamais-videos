import { Caption, NumeroRotulo, PillConveyor, Scene } from '@/kit';
import { PHARMACY } from '../timeline';
import { GROUND, useFilm } from './shared';

const logo = (slug: string, ratio: number) => ({ logo: `logos/pharmacies/${slug}.svg`, ratio });
const [drogasil, pagueMenos, panvel, saoPaulo] = PHARMACY.logos.map((l) => logo(l.slug, l.ratio));

export function Farmacia() {
  const film = useFilm();
  const { number, conveyor, note, pills } = PHARMACY;
  const [coupon, recipe] = [pills[0], pills[1]];
  return (
    <Scene ground={GROUND.farmacia}>
      <NumeroRotulo value={number.value} prefix={number.prefix} prefixScale={0.3} suffix={`${number.suffix} `} label={number.label} detail={number.detail} position="topo" align="center" from={number.from} to={number.to} />
      <PillConveyor
        from={conveyor.from}
        to={conveyor.to}
        speed={0.25}
        h={film.pharmacy.pill}
        rows={[
          { y: film.pharmacy.rows[0], dir: 'left', items: [drogasil, pagueMenos, panvel] },
          { y: film.pharmacy.rows[1], dir: 'right', items: [saoPaulo, { text: recipe, tone: 'solid', w: 540 }] },
          { y: film.pharmacy.rows[2], dir: 'left', items: [{ text: coupon }] },
        ]}
      />
      <Caption text={note.text} from={note.from} to={note.to} y={film.pharmacy.note} size={36} style={{ textAlign: 'center' }} />
    </Scene>
  );
}
