import { DashboardScreen } from '~/components/dashboard/DashboardScreen';

import { doctorQueries, doctorUser } from '@screens/fixtures/doctor';

export const meta = { title: 'Início do médico', route: '(doctor)/(tabs)/dashboard', audience: 'medico' };

export const states = {
  default: { role: 'doctor', user: doctorUser, queries: doctorQueries },
};

export default DashboardScreen;
