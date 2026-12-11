import { Scene } from '@/kit';
import { PillConveyor } from './pill-conveyor';

export function DemoPillConveyor() {
  return (
    <Scene ground="white">
      <PillConveyor
        from={10}
        to={130}
        rows={[
          { y: 1040, dir: 'left', items: [{ logo: 'logos/pharmacies/drogasil.svg', ratio: 500 / 81 }, { logo: 'logos/pharmacies/pague-menos.svg', ratio: 500 / 158 }, { logo: 'logos/pharmacies/panvel.svg', ratio: 500 / 105 }] },
          { y: 1180, dir: 'right', items: [{ logo: 'logos/pharmacies/drogaria-sao-paulo.svg', ratio: 500 / 90 }, { text: 'Receita digital, se indicada', tone: 'solid', w: 640 }] },
          { y: 1320, dir: 'left', items: [{ text: 'Cupom nas farmácias parceiras' }] },
        ]}
      />
    </Scene>
  );
}
