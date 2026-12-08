import { useEffect } from 'react';

import { StandaloneRecord } from '@/components/doctor/medical-record/StandaloneRecord';

import { fixture } from '@screens/fixture';
import { doctorMe } from '@screens/fixtures/doctor-web';
import { doctorWebRecordQueries } from '@screens/fixtures/doctor-web-patients';

export const meta = { audience: 'medico', device: 'desktop', title: 'Prontuário sem consulta (web)', route: 'doctor/records/[id]' };

const base = { user: doctorMe, params: { id: 'mr-avulso' }, pathname: '/doctor/records/mr-avulso', queries: doctorWebRecordQueries };

export const states = {
  evolucao: base,
  'receita-exames': { ...base, scrollTo: 'Receita' },
};

export default function Page() {
  const heading = fixture().scrollTo as string | undefined;
  useEffect(() => {
    if (!heading) return undefined;
    const timer = setTimeout(() => {
      const target = [...document.querySelectorAll('h2, h3, [role="heading"], span, p')].find((el) => el.children.length === 0 && el.textContent?.trim() === heading);
      target?.scrollIntoView({ block: 'start' });
    }, 400);
    return () => clearTimeout(timer);
  }, [heading]);
  return <StandaloneRecord id="mr-avulso" initialModuleId={null} />;
}
