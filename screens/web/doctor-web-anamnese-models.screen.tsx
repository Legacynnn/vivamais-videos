import { AnamneseListScreen } from '@/components/doctor/library/anamnese/AnamneseListScreen';

import { doctorMe } from '@screens/fixtures/doctor-web';
import { libraryBase } from '@screens/fixtures/doctor-web-library';

export const meta = { audience: 'medico', device: 'desktop', title: 'Biblioteca: anamneses (web)', route: 'doctor/library/anamnese' };

export const states = {
  default: { user: doctorMe, pathname: '/doctor/library/anamnese', queries: libraryBase },
};

export default AnamneseListScreen;
