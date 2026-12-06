import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../providers';
import { AppText } from './AppText';

type ListRowProps = {
  icon?: string;
  title: string;
  value?: string;
  danger?: boolean;
  chevron?: boolean;
  onPress?: () => void;
};

export function ListRow({
  icon,
  title,
  value,
  danger = false,
  chevron = true,
  onPress,
}: ListRowProps) {
  const theme = useTheme();
  const accent = danger ? theme.colors.status.danger : theme.colors.primary;
  const color = danger ? theme.colors.status.danger : theme.colors.text.primary;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}>
      {icon ? (
        <View style={[styles.icon, { backgroundColor: accent + '22' }]}>
          <AppText variant="body">{icon}</AppText>
        </View>
      ) : null}
      <AppText variant="body" style={[styles.title, { color }]}>
        {title}
      </AppText>
      {value ? (
        <AppText variant="caption" tone="muted">
          {value}
        </AppText>
      ) : null}
      {chevron && onPress ? (
        <AppText variant="heading" tone="muted" style={styles.chevron}>
          ›
        </AppText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  title: { flex: 1 },
  chevron: { marginLeft: 8 },
});
