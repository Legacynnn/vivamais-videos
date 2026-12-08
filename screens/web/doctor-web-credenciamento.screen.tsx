import { CredentialingScreen } from '@/components/doctor/credentialing/CredentialingScreen';

import { doctorProfileId } from '@screens/fixtures/doctor';
import { icpCertificates, sheetPartner, onboardingQueries, professions, registrations } from '@screens/fixtures/doctor-web-onboarding';
import { doctorMe } from '@screens/fixtures/doctor-web';

export const meta = { audience: 'medico', device: 'desktop', title: 'Credenciamento do médico (web)', route: 'doctor/credentialing' };

const base = { params: {}, pathname: '/doctor/credentialing' };
const sheetExtra = [
  { key: [`/partners/${doctorProfileId}/`], data: sheetPartner },
  { key: ['/partners/me/registrations/'], data: registrations },
  { key: ['/partners/professions/'], data: professions },
  { key: ['/icp/certificates/'], data: icpCertificates },
];

export const states = {
  'boas-vindas': { ...base, user: doctorMe, queries: onboardingQueries('boasVindas') },
  inicio: { ...base, user: doctorMe, queries: onboardingQueries('inicio') },
  'em-andamento': { ...base, user: doctorMe, queries: onboardingQueries('emAndamento') },
  'em-analise': { ...base, user: doctorMe, queries: onboardingQueries('emAnalise') },
  aprovado: { ...base, user: doctorMe, queries: onboardingQueries('aprovado') },
  'registro-profissional': { ...base, user: doctorMe, queries: onboardingQueries('emAndamento', sheetExtra), search: { step: 'professional' } },
  'certificado-digital': { ...base, user: doctorMe, queries: onboardingQueries('emAndamento', sheetExtra), search: { step: 'certificate' } },
};

export default CredentialingScreen;
