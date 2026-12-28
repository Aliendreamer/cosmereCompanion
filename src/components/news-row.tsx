import { Image, Linking, Pressable, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { formatDate } from '@/content/release';
import type { NewsItem } from '@/content/types';
import { useLanguage, useT } from '@/i18n';
import { brand, useColors } from '@/theme';

const ICONS = {
  youtube: (color: string) =>
    `<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="${color}"/></svg>`,
  blog: (color: string) =>
    `<svg viewBox="0 0 24 24"><path d="M5 5h14v2.5H5zM5 10.8h14v2.4H5zM5 16.5h9V19H5z" fill="${color}"/></svg>`,
};

// One news item; a tap opens the original.
export function NewsRow({ item }: { item: NewsItem }) {
  const { language } = useLanguage();
  const t = useT();
  const colors = useColors();
  const source = t.news.sources[item.source];
  const date = formatDate(item.date, language);
  const isVideo = item.source === 'youtube';

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${item.title}, ${source}, ${date}`}
      onPress={() => Linking.openURL(item.url)}
      style={[styles.row, { borderColor: colors.line }]}
    >
      <View style={[styles.picture, { backgroundColor: isVideo ? brand.teal : colors.card }]}>
        {item.image ? (
          <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} />
        ) : (
          <SvgXml
            xml={ICONS[item.source](isVideo ? brand.onTeal : colors.link)}
            width={26}
            height={26}
          />
        )}
      </View>
      <View style={styles.text}>
        <AppText variant="item">{item.title}</AppText>
        <AppText variant="soft">{`${source} · ${date}`}</AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  picture: {
    width: 104,
    height: 60,
    borderRadius: 10,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
});
