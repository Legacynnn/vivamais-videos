import { ModelsScreen } from '@/components/doctor/library/models/ModelsScreen';

import { doctorMe } from '@screens/fixtures/doctor-web';
import { libraryBase } from '@screens/fixtures/doctor-web-library';

export const meta = { audience: 'medico', device: 'desktop', title: 'Biblioteca: modelos de prontuário (web)', route: 'doctor/library' };

export const states = {
  default: { user: doctorMe, pathname: '/doctor/library', queries: libraryBase },
};

export default ModelsScreen;
