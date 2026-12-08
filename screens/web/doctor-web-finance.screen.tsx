import DoctorHomePage from '@/app/doctor/home/[id]/page';

import { doctorMe, doctorWebBase, doctorProfileId, financeQueries } from '@screens/fixtures/doctor-web-misc';

export const meta = { audience: 'medico', device: 'desktop', title: 'Financeiro do médico (web)', route: 'doctor/home/[id]?tab=financeiro' };

const common = { user: doctorMe, params: { id: doctorProfileId }, pathname: `/doctor/home/${doctorProfileId}`, search: { tab: 'financeiro' } };

export const states = {
  remuneracoes: { ...common, queries: [...financeQueries, ...doctorWebBase] },
  transferencias: { ...common, queries: [...financeQueries, ...doctorWebBase], press: ['Transferências'] },
};

export default DoctorHomePage;
