import { PatientsScreen } from '~/components/patients/PatientsScreen';

import { doctorQueries, doctorUser } from '@screens/fixtures/doctor';

export const meta = { title: 'Pacientes', route: '(doctor)/patients/index', audience: 'medico' };

export const states = {
  default: { role: 'doctor', user: doctorUser, queries: doctorQueries },
};

export default PatientsScreen;
