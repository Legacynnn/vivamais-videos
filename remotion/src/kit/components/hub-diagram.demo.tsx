import { Scene } from '@/kit';
import { HubDiagram } from './hub-diagram';

export function DemoHub() {
  return (
    <Scene ground="white">
      <HubDiagram
        centre={{ x: 540, y: 900 }}
        reach={392}
        tileAt={14}
        left={{ label: 'Médicos', at: 36, photo: 'people/rafael-hd.jpg' }}
        right={{ label: 'Paciente', at: 52, photo: 'people/ana.jpg' }}
        to={108}
        exit="right"
      />
    </Scene>
  );
}
