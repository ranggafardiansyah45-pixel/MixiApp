import React from 'react';
import { StyleProp, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../../providers';

type BadgeTone = 'primary' | 'danger' | 'success' | 'muted';

type BadgeProps = {
  count?: number;
  label?: string;
  tone?: BadgeTone;
  style?: StyleProp<ViewStyle>;
};

export function Badge({ count, label, tone = 'primary', style }: BadgeProps) {
  const theme = useTheme();

  const text =
    label !== undefined
      ? label
      : count !== undefined && count > 0
      ? count > 99
        ? '99+'
        : String(count)
      : '';

  if (text === '') {
    return null;
  }

  const backgroundColor =
    tone === 'danger'
      ? theme.colors.status.danger
      : tone === 'success'
      ? theme.colors.status.success
      : tone === 'muted'
      ? theme.colors.text.muted
      : theme.colors.primary;

  return (
    <View
      style={[
        {
          minWidth: 20,
          height: 20,
          borderRadius: theme.radius.full,
          paddingHorizontal: theme.spacing.sm - 2,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor,
        },
        style,
      ]}>
      <Text
        style={{
          color: theme.colors.textOnPrimary,
          fontSize: theme.typography.size.caption,
          fontWeight: theme.typography.weight.bold,
        }}>
        {text}
      </Text>
    </View>
  );
}
