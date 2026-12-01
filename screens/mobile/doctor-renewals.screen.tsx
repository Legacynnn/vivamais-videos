import { DoctorRenewalsScreen } from '~/components/renewal/DoctorRenewalsScreen';
import { doctorQueries, doctorUser } from '@screens/fixtures/doctor';

export const meta = { title: 'Renovações', route: '(doctor)/renewals', audience: 'medico' };

const base = { role: 'doctor', user: doctorUser, queries: doctorQueries };

export const states = {
  default: base,
};

export default DoctorRenewalsScreen;
