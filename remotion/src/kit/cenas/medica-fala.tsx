import { LegendaPalavras } from '../textos-prontos/legenda-palavras';
import { LowerThirdMedico } from '../textos-prontos/lower-third-medico';
import { CenaRoot, Plate, type Pt } from './shared';

export const MEDICA_FALA_FRAMES = 180;

export type MedicaFalaProps = { nome?: string; especialidade?: string; crm?: string; legenda?: string; mostrarNome?: boolean; foco?: Pt };

export function MedicaFala({ nome = 'Dra. Camila Rocha', especialidade = 'Cardiologista', crm = 'CRM-SP 214388', legenda = '', mostrarNome = true, foco }: MedicaFalaProps) {
  return (
    <CenaRoot>
      <Plate id="medica-webcam" focus={foco ?? { x: 0.53, y: 0.4 }} rate={0.85} push={1.06} over={176} />
      {mostrarNome ? <LowerThirdMedico name={nome} role={especialidade} crm={crm} photo={null} from={16} to={legenda ? 96 : 150} /> : null}
      {legenda ? <LegendaPalavras text={legenda} from={legenda && mostrarNome ? 108 : 20} position="base" /> : null}
    </CenaRoot>
  );
}
