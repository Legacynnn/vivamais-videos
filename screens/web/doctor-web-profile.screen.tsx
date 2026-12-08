import { ProfileScreen } from '@/components/doctor/profile/ProfileScreen';

import { agendaQueries, doctorWithPlan, profileQueries } from '@screens/fixtures/doctor-web-agenda';

export const meta = { audience: 'medico', device: 'desktop', title: 'Meu perfil (web)', route: 'doctor/profile' };

const base = { user: doctorWithPlan, pathname: '/doctor/profile', queries: agendaQueries(profileQueries) };

export const states = {
  default: base,
  dados: { ...base, search: { section: 'personal' } },
};

export default ProfileScreen;
