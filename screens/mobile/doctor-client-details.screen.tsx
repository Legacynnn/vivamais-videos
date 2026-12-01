import { ClientDetailsScreen } from '~/components/consultation/doctor/ClientDetailsScreen';
import { doctorQueries, doctorUser } from '@screens/fixtures/doctor';

export const meta = { title: 'Detalhes da consulta', route: '(doctor)/client-details', audience: 'medico' };

const base = { role: 'doctor', user: doctorUser, queries: doctorQueries, props: { consultationId: 'cons-3' } };

export const states = {
  agendada: base,
  concluida: { ...base, props: { consultationId: 'cons-1' } },
};

export default ClientDetailsScreen;
