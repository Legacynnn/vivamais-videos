import { ConsultationScreen } from '@/components/doctor/consultation/ConsultationScreen';

import { doctorProfileId } from '@screens/fixtures/doctor';
import { doctorMe } from '@screens/fixtures/doctor-web';
import { consultationId, prepareQueries } from '@screens/fixtures/doctor-web-consultation';

export const meta = { audience: 'medico', device: 'desktop', title: 'Pré-consulta (web)', route: 'doctor/consultations/[id]' };

export const states = {
  default: { user: doctorMe, params: { id: consultationId }, pathname: `/doctor/consultations/${consultationId}`, queries: prepareQueries },
};

export default function Screen() {
  return <ConsultationScreen id={consultationId} />;
}
