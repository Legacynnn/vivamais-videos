import { ConsultationScreen } from '@/components/doctor/consultation/ConsultationScreen';

import { doctorMe } from '@screens/fixtures/doctor-web';
import { closeDocumentsQueries, closeQueries, consultationId } from '@screens/fixtures/doctor-web-consultation';

export const meta = { audience: 'medico', device: 'desktop', title: 'Pós-consulta (web)', route: 'doctor/consultations/[id]' };

const base = { user: doctorMe, params: { id: consultationId }, pathname: `/doctor/consultations/${consultationId}`, queries: closeQueries };

export const states = {
  resumo: base,
  documentos: { ...base, queries: closeDocumentsQueries },
};

export default function Screen() {
  return <ConsultationScreen id={consultationId} />;
}
