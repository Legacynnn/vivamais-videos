import { AnamneseBuilder } from '@/components/doctor/library/anamnese/AnamneseBuilder';

import { doctorMe } from '@screens/fixtures/doctor-web';
import { libraryBase } from '@screens/fixtures/doctor-web-library';

export const meta = { audience: 'medico', device: 'desktop', title: 'Biblioteca: editor de anamnese (web)', route: 'doctor/library/anamnese/[id]' };

export const states = {
  default: { user: doctorMe, params: { id: 'form-geral' }, pathname: '/doctor/library/anamnese/form-geral', queries: libraryBase },
};

export default function Page() {
  return <AnamneseBuilder id="form-geral" />;
}
