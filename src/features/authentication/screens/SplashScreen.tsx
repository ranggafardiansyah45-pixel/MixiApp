import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTheme } from '../../../providers';
import { AppText } from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';

export function SplashScreen() {
  const theme = useTheme();

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <LiquidGlassView glassType="frosted" shape="panel" style={styles.logo}>
        <AppText variant="title" tone="accent">
          MX
        </AppText>
      </LiquidGlassView>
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
  logo: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { marginTop: 20 },
  loader: { marginTop: 32 },
});
