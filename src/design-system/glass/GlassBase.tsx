import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { useTheme } from '../../providers';

type GlassProps = ViewProps & {
  glassType?: 'clear' | 'regular';
  glassTintColor?: string;
  glassOpacity?: number;
  isInteractive?: boolean;
  ignoreSafeArea?: boolean;
  blurAmount?: number;
};

export function LiquidGlassView({
  glassType = 'regular',
  glassTintColor,
  glassOpacity,
  isInteractive,
  ignoreSafeArea,
  blurAmount,
  style,
  children,
  ...rest
}: GlassProps) {
  const theme = useTheme();
  const dark = theme.mode === 'dark';

  const sheen =
    glassType === 'clear'
      ? dark
        ? 'rgba(255,255,255,0.03)'
        : 'rgba(255,255,255,0.18)'
      : dark
      ? 'rgba(255,255,255,0.07)'
      : 'rgba(255,255,255,0.38)';
  const edge = dark ? 'rgba(255,255,255,0.30)' : 'rgba(255,255,255,0.95)';

  // TITIK SAMBUNG BLUR: di sini nanti BlurView native dipasang.
  // Selama belum ada, tampilan memakai kaca transparan (fallback).
  return (
    <View
      {...rest}
      style={[
        { backgroundColor: glassTintColor ?? theme.colors.glass },
        style,
      ]}>
      <View pointerEvents="none" style={[styles.sheen, { backgroundColor: sheen }]} />
      <View pointerEvents="none" style={[styles.edge, { backgroundColor: edge }]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
  },
  edge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth * 2,
  },
});
