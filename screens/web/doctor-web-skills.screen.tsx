import { SkillsScreen } from '@/components/doctor/library/skills/SkillsScreen';

import { doctorMe } from '@screens/fixtures/doctor-web';
import { libraryBase } from '@screens/fixtures/doctor-web-library';

export const meta = { audience: 'medico', device: 'desktop', title: 'Biblioteca: skills de IA (web)', route: 'doctor/library/skills' };

export const states = {
  default: { user: doctorMe, pathname: '/doctor/library/skills', queries: libraryBase },
};

export default SkillsScreen;
