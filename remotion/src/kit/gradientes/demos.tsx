import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { Scene } from '../scene';
import { Headline } from '../text';
import { clamp01 } from '../tokens';
import { DeviceScreen, useDemoDevice } from '../effects/shared';
import { G, type OverlayComponent } from './shared';
import { LEAD } from './timing';
import { WipeOverlay, GRAD_WIPE_FRAMES } from './wipe';
import { BloomOverlay, GRAD_BLOOM_FRAMES } from './bloom';
import { LiquidOverlay, GRAD_LIQUID_FRAMES } from './liquid';
import { MeshOverlay, GRAD_MESH_FRAMES } from './mesh';
import { ShutterOverlay, GRAD_SHUTTER_FRAMES } from './shutter';
import { PlusOverlay, GRAD_PLUS_FRAMES } from './plus';
import { RibbonOverlay, GRAD_RIBBON_FRAMES } from './ribbon';
import { GrainOverlay, GRAD_GRAIN_FRAMES } from './grain';
import { SplitOverlay, GRAD_SPLIT_FRAMES } from './split';
import { LightOverlay, GRAD_LIGHT_FRAMES } from './light';

function DemoBeat({ phone, desk, text, accent, from }: { phone: string; desk: string; text: string; accent: string; from: number }) {
  const device = useDemoDevice();
  return (
    <AbsoluteFill style={{ isolation: 'isolate', zIndex: 0 }}>
      <Scene ground="tile">
        <Headline text={text} accent={accent} from={from} />
        <DeviceScreen device={device} phone={phone} desk={desk} />
      </Scene>
    </AbsoluteFill>
  );
}

function gradStandalone<O extends Record<string, unknown>>(Overlay: OverlayComponent<O>, frames: number, cut = 0.5, options?: O) {
  return function GradStandalone({ transparent = false }: { transparent?: boolean }) {
    const frame = useCurrentFrame();
    const p = clamp01((frame - LEAD) / frames);
    const cutFrame = LEAD + Math.round(frames * cut);
    const over = frame >= LEAD && frame <= LEAD + frames;
    const overlay = over ? <Overlay p={p} {...(options as O)} /> : null;
    if (transparent) return <AbsoluteFill>{overlay}</AbsoluteFill>;
    return (
      <AbsoluteFill style={{ background: G.white }}>
        <Sequence durationInFrames={cutFrame}>
          <DemoBeat phone="client-home--default" desk="painel-empresa--default" text="Pergunte à Super IA" accent="Super IA" from={4} />
        </Sequence>
        <Sequence from={cutFrame}>
          <DemoBeat phone="ai-chat--answer" desk="relatorios--default" text="Receba a resposta" accent="resposta" from={Math.round(frames * (1 - cut)) + 2} />
        </Sequence>
        <AbsoluteFill style={{ zIndex: 1000 }}>{overlay}</AbsoluteFill>
      </AbsoluteFill>
    );
  };
}

export const DemoGradWipe = gradStandalone(WipeOverlay, GRAD_WIPE_FRAMES);
export const DemoGradBloom = gradStandalone(BloomOverlay, GRAD_BLOOM_FRAMES);
export const DemoGradLiquid = gradStandalone(LiquidOverlay, GRAD_LIQUID_FRAMES);
export const DemoGradMesh = gradStandalone(MeshOverlay, GRAD_MESH_FRAMES);
export const DemoGradShutter = gradStandalone(ShutterOverlay, GRAD_SHUTTER_FRAMES);
export const DemoGradPlus = gradStandalone(PlusOverlay, GRAD_PLUS_FRAMES);
export const DemoGradRibbon = gradStandalone(RibbonOverlay, GRAD_RIBBON_FRAMES);
export const DemoGradGrain = gradStandalone(GrainOverlay, GRAD_GRAIN_FRAMES);
export const DemoGradSplit = gradStandalone(SplitOverlay, GRAD_SPLIT_FRAMES);
export const DemoGradLight = gradStandalone(LightOverlay, GRAD_LIGHT_FRAMES);
