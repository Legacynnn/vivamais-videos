import { MedicalHistoryScreen } from '~/components/medical-record/screens/MedicalHistoryScreen';
import { doctorQueries, doctorUser } from '@screens/fixtures/doctor';

export const meta = { title: 'Histórico do paciente', route: '(doctor)/medical-record/history', audience: 'medico' };

const base = { role: 'doctor', user: doctorUser, queries: doctorQueries, props: { medicalRecordId: 'mr-1', patientId: 'patient-helena', patientName: 'Helena Souza' } };

export const states = {
  default: base,
};

export default MedicalHistoryScreen;
