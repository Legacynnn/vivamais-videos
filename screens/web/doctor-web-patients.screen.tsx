import { useEffect } from 'react';

import PatientsPage from '@/app/doctor/patients/page';

import { fixture } from '@screens/fixture';
import { doctorMe } from '@screens/fixtures/doctor-web';
import { doctorWebPatientsQueries } from '@screens/fixtures/doctor-web-patients';

export const meta = { audience: 'medico', device: 'desktop', title: 'Pacientes (web)', route: 'doctor/patients' };

const queries = doctorWebPatientsQueries;

const newPatient = { 'Nome completo': 'Sofia Ribeiro Andrade', 'E-mail': 'sofia.andrade@email.com', CPF: '390.533.447-05', 'Data de nascimento': '08/11/1990', Celular: '(11) 98123-4567' };

const setValue = (label: string, value: string) => {
  const field = [...document.querySelectorAll('label')].find((el) => el.textContent?.trim().startsWith(label));
  const input = (field?.htmlFor ? document.getElementById(field.htmlFor) : field?.querySelector('input')) as HTMLInputElement | null;
  if (!input) return;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

function Page() {
  const isFilled = Boolean(fixture().fillNewPatient);
  useEffect(() => {
    if (!isFilled) return undefined;
    let done = false;
    const observer = new MutationObserver(() => {
      if (done || !document.body.textContent?.includes('Nome completo')) return;
      done = true;
      setTimeout(() => Object.entries(newPatient).forEach(([label, value]) => setValue(label, value)), 80);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [isFilled]);
  return <PatientsPage />;
}

export const states = {
  lista: { user: doctorMe, pathname: '/doctor/patients', queries },
  'novo-paciente': { user: doctorMe, pathname: '/doctor/patients', queries, press: ['Novo paciente', 'Escolha', 'Feminino'], fillNewPatient: true },
};

export default Page;
