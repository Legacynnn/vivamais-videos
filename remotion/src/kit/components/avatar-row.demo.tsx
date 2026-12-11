import { Scene } from '@/kit';
import { AvatarRow } from './avatar-row';

const PEOPLE = [
  { photo: 'people/rafael-hd.jpg', label: 'Clínica geral' },
  { photo: 'people/camila-rocha.jpg', label: 'Nutrição' },
  { photo: 'people/mariana.jpg', label: 'Endocrinologia' },
  { photo: 'people/ana.jpg', label: 'Clínica geral' },
  { photo: 'people/rafael-hd.jpg', label: 'Nutrição' },
  { photo: 'people/camila-rocha.jpg', label: 'Endocrinologia' },
] as const;

export function DemoAvatarRow() {
  return (
    <Scene ground="white">
      <AvatarRow people={PEOPLE} stackAt={{ x: 148, y: 900 }} from={6} openAt={40} y={900} to={150} />
    </Scene>
  );
}
