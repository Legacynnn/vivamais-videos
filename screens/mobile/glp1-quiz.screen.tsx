import { Glp1QuizScreen } from '~/components/glp1-quiz/Glp1QuizScreen';

import { glp1State } from '@screens/fixtures/glp1';

export const meta = { audience: 'paciente', title: 'Ficha GLP-1', route: '(client)/glp1-quiz' };

export const states = {
  objetivo: glp1State('blank'),
  'objetivo-marcado': glp1State('picked'),
  perfil: glp1State('completed'),
};

export default Glp1QuizScreen;
