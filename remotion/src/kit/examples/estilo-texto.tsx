import { Caption, Headline, Scene } from '..';

export const TEXTO_FRAMES = 150;

export function EstiloTexto() {
  return (
    <Scene ground="tile">
      <Headline text="A IA resume a anamnese" accent="IA" from={0} to={48} y={420} />
      <Headline text="Você escolhe o horário" accent="Você" from={60} to={108} y={420} />
      <Headline text="Pronto, a consulta está marcada" accent="marcada" from={120} y={420} />
      <Caption text="Uma linha, descreve a ação. Palavra de destaque em gradiente." from={8} y={600} />
    </Scene>
  );
}
