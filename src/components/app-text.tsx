import { StyleSheet, Text, type TextProps } from 'react-native';

import { fonts, useColors } from '@/theme';

type Props = TextProps & {
  variant?: keyof typeof styles;
  color?: string;
};

export function AppText({ variant = 'body', color, style, ...props }: Props) {
  const colors = useColors();
  const isHeading = variant === 'title' || variant === 'heading';

  return (
    <Text
      accessibilityRole={isHeading ? 'header' : undefined}
      {...props}
      style={[
        styles[variant],
        { color: color ?? (variant === 'soft' ? colors.soft : colors.text) },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.title, fontSize: 34, lineHeight: 40 },
  heading: { fontFamily: fonts.title, fontSize: 22, lineHeight: 28 },
  item: { fontFamily: fonts.titleMedium, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23 },
  strong: { fontFamily: fonts.strong, fontSize: 16, lineHeight: 22 },
  soft: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
});
