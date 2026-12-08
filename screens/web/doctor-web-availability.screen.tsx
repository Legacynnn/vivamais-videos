import { AgendaScreen } from '@/components/doctor/agenda/AgendaScreen';

import { doctorMe } from '@screens/fixtures/doctor-web';
import { agendaQueries } from '@screens/fixtures/doctor-web-agenda';

export const meta = { audience: 'medico', device: 'desktop', title: 'Horários de atendimento (web)', route: 'doctor/agenda' };

export const states = {
  default: { user: doctorMe, pathname: '/doctor/agenda', search: { view: 'week', date: '2026-11-26' }, queries: agendaQueries(), press: ['Editar horários de atendimento'] },
};

export default AgendaScreen;
