import { PatientDetailScreen } from '~/components/patients/PatientDetailScreen';
import { doctorQueries, doctorUser } from '@screens/fixtures/doctor';

export const meta = { title: 'Paciente', route: '(doctor)/patients/[id]', audience: 'medico' };

const base = { role: 'doctor', user: doctorUser, queries: doctorQueries, props: { patientId: 'patient-helena' } };

export const states = {
  default: base,
};

export default PatientDetailScreen;
