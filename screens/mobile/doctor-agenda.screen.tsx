import { DoctorAgendaScreen } from '~/components/doctor-agenda/DoctorAgendaScreen';

import { doctorQueries, doctorUser } from '@screens/fixtures/doctor';

export const meta = { title: 'Agenda', route: '(doctor)/(tabs)/consultas/index', audience: 'medico' };

const base = { role: 'doctor', user: doctorUser, queries: doctorQueries };

export const states = {
  calendar: base,
  list: { ...base, press: ['Lista'] },
};

export default DoctorAgendaScreen;
