import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTheme } from '../../../providers';
import { AppText, MixiLogo } from '../../../design-system/components';

export function SplashScreen() {
  const theme = useTheme();

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <MixiLogo size={112} />
      <AppText variant="title" style={styles.name}>
        MixiApp
      </AppText>
      <AppText variant="caption" tone="muted">
        MX Glass Chat
      </AppText>
      <ActivityIndicator color={theme.colors.primary} style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  name: { marginTop: 20 },
  loader: { marginTop: 32 },
});
