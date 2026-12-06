import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../design-system/components';

type Props = {
  title: string;
  subtitle?: string;
  onBack: () => void;
};

export function AuthHeader({ title, subtitle, onBack }: Props) {
  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={onBack}
        hitSlop={12}
        style={styles.back}>
        <AppText variant="title" tone="accent">
          ‹
        </AppText>
      </Pressable>
      <AppText variant="title">{title}</AppText>
      {subtitle ? (
        <AppText variant="body" tone="secondary" style={styles.subtitle}>
          {subtitle}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 24 },
  back: { alignSelf: 'flex-start', marginBottom: 12 },
  subtitle: { marginTop: 4 },
});
