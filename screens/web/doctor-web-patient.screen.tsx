import { useEffect } from 'react';

import { PatientScreen } from '@/components/doctor/patients/PatientScreen';

import { fixture } from '@screens/fixture';
import { doctorMe } from '@screens/fixtures/doctor-web';
import { doctorWebPatientQueries } from '@screens/fixtures/doctor-web-patients';

export const meta = { audience: 'medico', device: 'desktop', title: 'Paciente: prontuário e histórico (web)', route: 'doctor/patients/[id]' };

const queries = doctorWebPatientQueries;
const base = { user: doctorMe, params: { id: 'patient-helena' }, pathname: '/doctor/patients/patient-helena', queries };

export const states = {
  resumo: base,
  historico: { ...base, scrollTo: 'patient.history' },
  documentos: { ...base, scrollTo: 'patient.documents' },
};

export { patientRects as rects } from '@screens/kit/doctor-web-rects';

export default function Page() {
  const anchor = fixture().scrollTo as string | undefined;
  useEffect(() => {
    if (!anchor) return undefined;
    const timer = setTimeout(() => document.querySelector(`[data-ai-anchor="${anchor}"]`)?.scrollIntoView({ block: 'start' }), 300);
    return () => clearTimeout(timer);
  }, [anchor]);
  return <PatientScreen id="patient-helena" />;
}
