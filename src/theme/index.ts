import { useColorScheme } from 'react-native';

// The look of the app, from the approved mockup in docs/design/mockup.html.
const light = {
  background: '#ffffff',
  card: '#edf4f2',
  line: '#d5e0dd',
  text: '#10292c',
  soft: '#4d676a',
  link: '#0f4c52',
};

const dark: typeof light = {
  background: '#0b2427',
  card: '#12363a',
  line: '#1f4448',
  text: '#eaf4f1',
  soft: '#a5c0be',
  link: '#8fd0c9',
};

// The same in light and dark.
export const brand = {
  teal: '#0f4c52',
  onTeal: '#ffffff',
  coral: '#ff7a59',
  onCoral: '#3b1206',
};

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
