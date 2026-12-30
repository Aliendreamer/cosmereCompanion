import Constants from 'expo-constants';

type Palette = {
  background: string;
  card: string;
  line: string;
  text: string;
  soft: string;
  link: string;
};

export type LabelColors = {
  // The same in light and dark, each with the colour of what stands on it.
  main: string;
  onMain: string;
  accent: string;
  onAccent: string;
  light: Palette;
  dark: Palette;
};

// The colours of the label the app was built for; app.config.ts puts them here.
export const labelColors: LabelColors = Constants.expoConfig!.extra!.colors;
