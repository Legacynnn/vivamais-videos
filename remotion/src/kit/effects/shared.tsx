import type { ReactNode } from 'react';
import { useVideoConfig } from 'remotion';
import { Desktop, Phone, Screen, deskPlace, phonePlace, type Place } from '..';

export type DemoDevice = { kind: 'phone' | 'desk'; place: Place; portrait: boolean; w: number; h: number };

export function useDemoDevice(): DemoDevice {
  const { width, height } = useVideoConfig();
  if (width > height) return { kind: 'desk', place: deskPlace(960, 622, 0.88), portrait: false, w: width, h: height };
  const ratio = width / height > 0.7;
  return { kind: 'phone', place: ratio ? phonePlace(540, 790, 1.1) : phonePlace(540, 950, 1.3), portrait: true, w: width, h: height };
}

export function DeviceScreen({ device, phone = 'client-home--default', desk = 'painel-empresa--default', scroll }: { device: DemoDevice; phone?: string; desk?: string; scroll?: number }): ReactNode {
  return device.kind === 'phone' ? (
    <Phone place={device.place}>
      <Screen id={phone} scroll={scroll} />
    </Phone>
  ) : (
    <Desktop place={device.place}>
      <Screen id={desk} scroll={scroll} />
    </Desktop>
  );
}
