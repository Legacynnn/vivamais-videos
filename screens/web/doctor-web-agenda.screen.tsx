import { AgendaScreen } from '@/components/doctor/agenda/AgendaScreen';

import { doctorMe } from '@screens/fixtures/doctor-web';
import { agendaQueries } from '@screens/fixtures/doctor-web-agenda';

export const meta = { audience: 'medico', device: 'desktop', title: 'Agenda do médico (web)', route: 'doctor/agenda' };

const base = { user: doctorMe, pathname: '/doctor/agenda', queries: agendaQueries() };

export const states = {
  semana: { ...base, search: { view: 'week', date: '2026-11-26' } },
  dia: { ...base, search: { view: 'day', date: '2026-11-26' } },
};

export default AgendaScreen;
