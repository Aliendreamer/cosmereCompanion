import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { fonts } from '@/theme';
import { sceneSvg, titleColor } from '@/worlds/scene';

type Props = { title: string; world: string; fullness: number; width: number };

// A book cover in the world of its saga. Whatever holds it names the book, so screen readers skip the cover.
export function Cover({ title, world, fullness, width }: Props) {
  // Long titles need smaller letters to stay on the dark ground.
  const size = (title.length > 20 ? 0.092 : 0.112) * width;

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.cover, { width, height: width * 1.5 }]}
    >
      <SvgXml xml={sceneSvg(world, fullness)} width="100%" height="100%" />
      <AppText
        maxFontSizeMultiplier={1}
        color={titleColor(world)}
        style={[styles.title, { fontSize: size, lineHeight: size * 1.15, margin: width * 0.07 }]}
      >
        {title}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { borderRadius: 7, overflow: 'hidden' },
  title: { position: 'absolute', left: 0, right: 0, bottom: 0, fontFamily: fonts.title },
});
