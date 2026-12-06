import React from 'react';
import { Text, TextProps } from 'react-native';
import { useTheme } from '../../providers';

export type AppTextVariant = 'title' | 'heading' | 'body' | 'caption';
export type AppTextTone =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'accent'
  | 'onPrimary';

type AppTextProps = TextProps & {
  variant?: AppTextVariant;
  tone?: AppTextTone;
};

export function AppText({
  variant = 'body',
  tone = 'primary',
  style,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  const t = theme.typography;

  const variants = {
    title: { fontSize: t.size.headline, fontWeight: t.weight.bold },
    heading: { fontSize: t.size.subtitle, fontWeight: t.weight.semibold },
    body: { fontSize: t.size.body, fontWeight: t.weight.regular },
    caption: { fontSize: t.size.small, fontWeight: t.weight.medium },
  };

  const color =
    tone === 'accent'
      ? theme.colors.primary
      : tone === 'onPrimary'
      ? theme.colors.textOnPrimary
      : theme.colors.text[tone];

  return <Text {...rest} style={[variants[variant], { color }, style]} />;
}
