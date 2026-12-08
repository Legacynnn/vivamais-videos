import { doctorAccess, doctorExtraQueries, doctorQueries, doctorUser, patients } from '@screens/fixtures/doctor';
import camilaPhoto from '@screens/../assets/people/doctors/camila-rocha.jpg';

export const doctorMe = {
  ...doctorUser,
  status: 'online',
  profile: { ...doctorUser.profile, avatar_url: camilaPhoto, register_label: 'CRM-SP 123456', gender: 'FEMALE', bio: 'Clínica geral com foco em atenção primária e saúde da família.' },
};

export const credentialingApproved = {
  status: 'APPROVED',
  reason: null,
  submitted_for_review_at: '2025-08-14T10:00:00-03:00',
  status_changed_at: '2025-08-16T10:00:00-03:00',
  items: ['professional', 'specialties', 'profile', 'contact', 'address', 'availability', 'diploma', 'certificate', 'payout'].map((key) => ({ key, state: 'done', summary: null, required: true })),
  document_hints: [],
  onboarding: doctorAccess.onboarding,
};

export const doctorWebBase: { key: unknown[]; data: unknown }[] = [
  { key: ['/users/me/'], data: doctorMe },
  { key: ['/users/me/tours/'], data: [] },
  { key: ['/partners/me/credentialing/'], data: credentialingApproved },
  { key: ['/referrals/me/invite/'], data: { code: 'CAMILA10', url: 'https://vivamais.ai/convite/CAMILA10' } },
  ...doctorQueries,
  ...doctorExtraQueries,
];

export { patients };
