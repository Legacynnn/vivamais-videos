import { PlantaoSummaryScreen } from '~/components/plantao/PlantaoSummaryScreen';
import { doctorQueries, doctorUser } from '@screens/fixtures/doctor';

export const meta = { title: 'Resumo do plantão', route: '(doctor)/plantao/summary', audience: 'medico' };

const base = { role: 'doctor', user: doctorUser, queries: doctorQueries, props: { shiftId: 'shift-1' } };

export const states = {
  default: base,
};

export default PlantaoSummaryScreen;
