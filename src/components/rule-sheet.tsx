import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Blocks, Card, Parts, RuleLink, useOpenRule, Values } from '@/components/rule-text';
import { symbolsIn } from '@/rules/blocks';
import type { SheetNote, SheetSection, SheetTile } from '@/rules/types';
import { fonts, GUTTER, useColors } from '@/theme';

// The sheet of a ready character, section by section as the rules file has it.
export function RuleSheet({ sections }: { sections: SheetSection[] }) {
  return sections.map(({ title, tiles, values, notes }, index) => (
    <View key={index} style={styles.section}>
      {title && (
        <AppText variant="heading" style={styles.title}>
          {title}
        </AppText>
      )}
      {tiles && (
        <View style={styles.tiles}>
          {tiles.map((tile) => (
            <Tile key={tile.label} tile={tile} />
          ))}
        </View>
      )}
      {values && <Values values={values} />}
      {notes && (
        <Card>
          {notes.map((note, place) => (
            <Note key={place} note={note} />
          ))}
        </Card>
      )}
    </View>
  ));
}

function Tile({ tile: { label, text, note, to } }: { tile: SheetTile }) {
  const open = useOpenRule();
  const { fontScale } = useWindowDimensions();
  const { card, link } = useColors();
  // Read out as one: the name, then the number.
  const spoken = [label, text, note].filter(Boolean).join(', ');
  const style = [styles.tile, { minWidth: 96 * fontScale, backgroundColor: card }];
  const inside = (
    <>
      <AppText style={styles.number}>{text}</AppText>
      <AppText variant="soft" color={to && link} style={[styles.label, to && styles.link]}>
        {label}
      </AppText>
      {note && (
        <AppText variant="soft" style={styles.label}>
          {note}
        </AppText>
      )}
    </>
  );

  return to ? (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={spoken}
      onPress={() => open(to)}
      style={style}
    >
      {inside}
    </Pressable>
  ) : (
    <View accessible accessibilityLabel={spoken} style={style}>
      {inside}
    </View>
  );
}

function Note({ note: { name, to, activation, text } }: { note: SheetNote }) {
  return (
    <View>
      {name &&
        (to ? (
          <RuleLink to={to} text={name} />
        ) : (
          // Beside a text the name is its heading, and alone it is a line of a list.
          <AppText variant={text ? 'strong' : 'body'}>
            <Parts parts={symbolsIn(name)} />
          </AppText>
        ))}
      {activation && <Blocks text={activation} />}
      {text && <Blocks text={text} />}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  title: { paddingHorizontal: GUTTER, paddingTop: 8 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: GUTTER },
  // Three in a row, or fewer when the letters are large.
  tile: {
    flexGrow: 1,
    flexBasis: '30%',
    maxWidth: '100%',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 10,
    borderRadius: 14,
  },
  number: { fontFamily: fonts.title, fontSize: 22, lineHeight: 28 },
  label: { textAlign: 'center' },
  link: { textDecorationLine: 'underline' },
});
