import { useColorScheme } from 'react-native';

import { labelColors } from './label';

const { light, dark, main, onMain, accent, onAccent } = labelColors;

// The same in light and dark.
export const brand = { main, onMain, accent, onAccent };

export type Colors = typeof light;

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}

// Android picks a face by family name, not by weight, so every weight is its own family.
export const fonts = {
  title: 'Literata_700Bold',
  titleMedium: 'Literata_500Medium',
  body: 'Commissioner_400Regular',
  strong: 'Commissioner_600SemiBold',
  bold: 'Commissioner_700Bold',
};

// Space between the edge of the screen and the content.
export const GUTTER = 20;
