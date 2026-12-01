import { OnCallPatientDetailScreen } from '~/components/plantao/OnCallPatientDetailScreen';
import { shiftLive } from '@screens/fixtures/doctor';
import { doctorQueries, doctorUser } from '@screens/fixtures/doctor';

export const meta = { title: 'Paciente do plantão', route: '(doctor)/plantao/patient-detail', audience: 'medico' };

const base = { role: 'doctor', user: doctorUser, queries: doctorQueries, props: { queueId: 'q-1' }, shift: shiftLive };

export const states = {
  default: base,
};

export default OnCallPatientDetailScreen;
