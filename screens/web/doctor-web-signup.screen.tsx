import AuthGroupLayout from '@/app/(auth)/layout';
import { DoctorSignUpFlow } from '@/components/shared/auth/DoctorSignUpFlow';

export const meta = { audience: 'medico', device: 'desktop', title: 'Cadastro do médico (web)', route: 'signup/doctor' };

const prefill = { name: 'Camila Rocha', phone: '11987654321', email: 'camila.rocha@gmail.com' };

const base = { user: null, params: {}, pathname: '/signup/doctor', queries: [] };

export const states = {
  dados: { ...base },
  senha: { ...base, press: ['Continuar'] },
};

export default function DoctorSignUpScreen() {
  return (
    <AuthGroupLayout>
      <DoctorSignUpFlow next={null} sitePrefill={prefill} leadToken={null} mayHaveContact={false} />
    </AuthGroupLayout>
  );
}
