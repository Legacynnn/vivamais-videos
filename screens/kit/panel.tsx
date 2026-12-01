import type { ComponentType } from 'react';

import PanelLayout from '@/app/painel-empresarial/layout';

export function panel<P extends object>(Page: ComponentType<P>) {
  return function PanelScreen(props: P) {
    return (
      <PanelLayout>
        <Page {...props} />
      </PanelLayout>
    );
  };
}
