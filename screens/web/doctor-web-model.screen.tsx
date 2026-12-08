import { ModelBuilder } from '@/components/doctor/library/models/ModelBuilder';

import { doctorMe } from '@screens/fixtures/doctor-web';
import { libraryBase } from '@screens/fixtures/doctor-web-library';

export const meta = { audience: 'medico', device: 'desktop', title: 'Biblioteca: editor de modelo (web)', route: 'doctor/library/models/[id]' };

export const states = {
  default: { user: doctorMe, params: { id: 'mod-geral' }, pathname: '/doctor/library/models/mod-geral', queries: libraryBase },
};

export default function Page() {
  return <ModelBuilder modelId="mod-geral" />;
}
