import { PATIENT } from '../kit/story';
import { Field, Menu, PrimaryButton, SecondaryButton, SelectBox, SheetFrame, TextBox } from './NovaConsultaSheet';
import { TILE } from './AgendaDesk';

export type NovoPacienteField = 'name' | 'email' | 'cpf' | 'birth' | 'gender' | 'phone';

export type NovoPacienteState = {
  open: number;
  name: string;
  email: string;
  cpf: string;
  birth: string;
  gender: string | null;
  genderMenu: boolean;
  hotOption: boolean;
  phone: string;
  focus: NovoPacienteField | null;
  caret: boolean;
  submitDown: boolean;
};

export const NOVO_IDLE: NovoPacienteState = { open: -1, name: PATIENT.name, email: '', cpf: '', birth: '', gender: null, genderMenu: false, hotOption: false, phone: '', focus: null, caret: true, submitDown: false };

export const NOVO_W = 480;

export function NovoPacienteSheet({ state }: { state: NovoPacienteState }) {
  const box = (field: NovoPacienteField, value: string, placeholder: string) => <TextBox value={value} placeholder={placeholder} focused={state.focus === field} caret={state.caret} press={`np-${field}`} />;
  return (
    <SheetFrame
      open={state.open}
      width={NOVO_W}
      title="Novo paciente"
      subtitle="Ele entra direto na sua lista de pacientes."
      subtitleId="np-subtitle"
      closeId="np-close"
      part="novo-sheet"
      z={60}
      footer={
        <>
          <SecondaryButton label="Cancelar" press="np-cancel" />
          <PrimaryButton label="Cadastrar paciente" press="np-submit" radius={999} down={state.submitDown} />
        </>
      }
    >
      <form style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Field label="Nome completo">{box('name', state.name, '')}</Field>
        <Field label="E-mail" description="O paciente usa esse e-mail para entrar no app.">
          {box('email', state.email, 'paciente@email.com')}
        </Field>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, alignItems: 'start' }}>
          <Field label="CPF">{box('cpf', state.cpf, '000.000.000-00')}</Field>
          <Field label="Data de nascimento">{box('birth', state.birth, 'dd/mm/aaaa')}</Field>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, alignItems: 'start' }}>
          <div style={{ position: 'relative' }}>
            <Field label="Sexo biológico">
              <SelectBox value={state.gender} placeholder="Escolha" open={state.genderMenu} press="np-gender" />
            </Field>
            {state.genderMenu ? (
              <Menu part="np-gender-menu" style={{ left: 0, right: 0, top: 70 }}>
                {['Feminino', 'Masculino'].map((option) => (
                  <span key={option} data-press={option === 'Feminino' ? 'np-gender-fem' : undefined} style={{ display: 'flex', alignItems: 'center', height: 36, padding: '0 10px', borderRadius: 8, fontSize: 14, lineHeight: '20px', background: option === 'Feminino' && state.hotOption ? TILE : 'transparent' }}>
                    {option}
                  </span>
                ))}
              </Menu>
            ) : null}
          </div>
          <Field label="Celular">{box('phone', state.phone, '(00) 00000-0000')}</Field>
        </div>
      </form>
    </SheetFrame>
  );
}
