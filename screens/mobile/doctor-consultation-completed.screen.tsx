import { CompletedConsultationScreen } from '~/components/consultation/doctor/CompletedConsultationScreen';
import { doctorQueries, doctorUser } from '@screens/fixtures/doctor';

export const meta = { title: 'Consulta concluída', route: '(doctor)/consultation/completed', audience: 'medico' };

const base = { role: 'doctor', user: doctorUser, queries: doctorQueries, props: { consultationId: 'cons-1' } };

export const states = {
  default: base,
};

export default CompletedConsultationScreen;
