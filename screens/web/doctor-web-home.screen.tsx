import DoctorHomePage from '@/app/doctor/home/[id]/page';

import { doctorProfileId } from '@screens/fixtures/doctor';
import { doctorMe, doctorWebBase } from '@screens/fixtures/doctor-web';
import { homeQueries } from '@screens/fixtures/doctor-web-agenda';

export const meta = { audience: 'medico', device: 'desktop', title: 'Início do médico (web)', route: 'doctor/home/[id]' };

const queries = [...homeQueries, ...doctorWebBase];

export const states = {
  default: { user: doctorMe, params: { id: doctorProfileId }, pathname: `/doctor/home/${doctorProfileId}`, queries },
};

export { homeRects as rects } from '@screens/kit/doctor-web-rects';

export default DoctorHomePage;
