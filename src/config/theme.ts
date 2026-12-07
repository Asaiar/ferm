export const PALETTE = {
  ink: 0x1a1c2c,
  night: 0x333c57,
  stone: 0x566c86,
  stoneLight: 0x94b0c2,
  white: 0xf4f4f4,
  gold: 0xffcd75,
  terracotta: 0xef7d57,
  red: 0xb13e53,
  plum: 0x5d275d,
  navy: 0x29366f,
  sky: 0x41a6f6,
  cyan: 0x73eff7,
  green: 0x38b764,
  greenLight: 0xa7f070,
  soil: 0x8f563b,
  soilDark: 0x663931,
} as const;

export const LAYOUT = {
  width: 360,
  height: 640,
  hudHeight: 64,
  bottomHeight: 72,
  plotSize: 96,
  plotGap: 16,
  gridX: 76,
  gridY: 200,
} as const;

export type PaletteColor = keyof typeof PALETTE;

export function cssColor(color: number): string {
  return `#${color.toString(16).padStart(6, '0')}`;
}
