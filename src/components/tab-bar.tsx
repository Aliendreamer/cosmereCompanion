import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { brand, fonts, useColors } from '@/theme';

const ICONS = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  news: 'M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7',
  books: 'M5 4h5v16H5zM10 4h4v16h-4zM15 5l4-1 2 15-4 1z',
  rules: 'M12 6c-2-1.6-5-2-8-2v14c3 0 6 .4 8 2 2-1.6 5-2 8-2V4c-3 0-6 .4-8 2zM12 6v14',
  settings:
    'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM9 14.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z',
};

function icon(name: keyof typeof ICONS, color: string, fill: string): string {
  return `<svg viewBox="0 0 24 24"><path d="${ICONS[name]}" fill="${fill}" stroke="${color}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}

type Props = {
  tabs: { name: string; label: string; icon: keyof typeof ICONS }[];
  active: string;
  onSelect: (name: string) => void;
};

// Our own bar, because the built-in one describes itself to screen readers in English only.
export function TabBar({ tabs, active, onSelect }: Props) {
  const { bottom } = useSafeAreaInsets();
  const colors = useColors();

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        { paddingBottom: bottom + 6, backgroundColor: colors.background, borderColor: colors.line },
      ]}
    >
      {tabs.map((tab) => {
        const selected = tab.name === active;
        const color = selected ? colors.link : colors.soft;
        return (
          <Pressable
            key={tab.name}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected }}
            onPress={() => onSelect(tab.name)}
            style={styles.tab}
          >
            <SvgXml
              xml={icon(tab.icon, color, selected ? brand.coral : 'none')}
              width={24}
              height={24}
            />
            <AppText
              variant="soft"
              color={color}
              maxFontSizeMultiplier={1.3}
              numberOfLines={1}
              style={[styles.label, selected && styles.selected]}
            >
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', paddingTop: 6, borderTopWidth: StyleSheet.hairlineWidth },
  tab: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 13, lineHeight: 18 },
  selected: { fontFamily: fonts.bold },
});
