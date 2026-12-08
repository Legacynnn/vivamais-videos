import { ConsultationsScreen } from '@/components/doctor/consultations/ConsultationsScreen';

import { doctorMe, doctorWebBase } from '@screens/fixtures/doctor-web';
import { consultationsExtra, consultationsQueries } from '@screens/fixtures/doctor-web-misc';

export const meta = { audience: 'medico', device: 'desktop', title: 'Consultas encerradas (web)', route: 'doctor/consultations' };

export const states = {
  default: { user: doctorMe, pathname: '/doctor/consultations', queries: [...consultationsQueries, ...consultationsExtra, ...doctorWebBase] },
};

export default ConsultationsScreen;
