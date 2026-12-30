import { StyleSheet, TextInput } from 'react-native';

import { fonts, GUTTER, useColors } from '@/theme';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
};

export function SearchField({ label, value, onChange, onSubmit }: Props) {
  const colors = useColors();

  return (
    <TextInput
      accessibilityLabel={label}
      placeholder={label}
      placeholderTextColor={colors.soft}
      value={value}
      onChangeText={onChange}
      onSubmitEditing={onSubmit}
      autoCorrect={false}
      clearButtonMode="while-editing"
      returnKeyType="search"
      // The next search replaces the last one.
      selectTextOnFocus
      style={[styles.search, { backgroundColor: colors.card, color: colors.text }]}
    />
  );
}

const styles = StyleSheet.create({
  search: {
    minHeight: 48,
    marginHorizontal: GUTTER,
    paddingHorizontal: 16,
    borderRadius: 14,
    fontFamily: fonts.body,
    fontSize: 16,
  },
});
