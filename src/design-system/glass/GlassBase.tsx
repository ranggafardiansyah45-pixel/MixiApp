import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { useTheme } from '../../providers';

export type GlassShape = 'panel' | 'card' | 'pill' | 'circle';
export type GlassLevel = 'clear' | 'regular' | 'frosted';

type GlassProps = ViewProps & {
  glassType?: GlassLevel;
  shape?: GlassShape;
  glassTintColor?: string;
  glassOpacity?: number;
  isInteractive?: boolean;
  ignoreSafeArea?: boolean;
  blurAmount?: number;
};

const RADIUS: Record<GlassShape, number> = {
  panel: 28,
  card: 24,
  pill: 9999,
  circle: 9999,
};

const TINT_ALPHA = {
  dark: { clear: 0.05, regular: 0.09, frosted: 0.15 },
  light: { clear: 0.35, regular: 0.5, frosted: 0.68 },
};

export function LiquidGlassView({
  glassType = 'regular',
  shape = 'card',
  style,
  children,
  ...rest
}: GlassProps) {
  const theme = useTheme();
  const dark = theme.mode === 'dark';
  const alpha = (dark ? TINT_ALPHA.dark : TINT_ALPHA.light)[glassType];

  const background = 'rgba(255,255,255,' + alpha + ')';
  const border = dark ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.85)';
  const sheen = dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.30)';
  const streak = dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.22)';
  const edge = dark ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,1)';

  // TITIK SAMBUNG BLUR: BlurView native dipasang di sini nanti.
  // Selama belum ada, tampilan memakai kaca transparan (fallback PRD).
  return (
    <View
      {...rest}
      style={[
        {
          backgroundColor: background,
          borderColor: border,
          borderWidth: 1,
          borderRadius: RADIUS[shape],
          overflow: 'hidden',
        },
        style,
      ]}>
      <View pointerEvents="none" style={[styles.sheen, { backgroundColor: sheen }]} />
      <View pointerEvents="none" style={[styles.streak, { backgroundColor: streak }]} />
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
  streak: {
    position: 'absolute',
    top: '-80%',
    left: '38%',
    width: '26%',
    height: '260%',
    transform: [{ rotate: '24deg' }],
  },
  edge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth * 2,
  },
});
