import { DoctorPerfilScreen } from '~/components/doctor-perfil/DoctorPerfilScreen';

import { doctorQueries, doctorUser } from '@screens/fixtures/doctor';

export const meta = { title: 'Perfil do médico', route: '(doctor)/(tabs)/perfil/index', audience: 'medico' };

export const states = {
  default: { role: 'doctor', user: doctorUser, queries: doctorQueries },
};

export default DoctorPerfilScreen;
