import { FaturamentoScreen } from '~/components/billing/FaturamentoScreen';

import { doctorQueries, doctorUser } from '@screens/fixtures/doctor';

export const meta = { title: 'Faturamento', route: '(doctor)/(tabs)/faturamento/index', audience: 'medico' };

export const states = {
  default: { role: 'doctor', user: doctorUser, queries: doctorQueries },
};

export default FaturamentoScreen;
