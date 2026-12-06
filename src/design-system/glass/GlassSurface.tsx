import React from 'react';
import {
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { LiquidGlassView } from '@sbaiahmed1/react-native-blur';
import { useTheme } from '../../providers';

type GlassSurfaceProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function GlassSurface({ children, style }: GlassSurfaceProps) {
  const theme = useTheme();

  return (
    <LiquidGlassView
      glassType="clear"
      glassTintColor={theme.colors.glass}
      glassOpacity={1}
      isInteractive={false}
      ignoreSafeArea={false}
      style={[
        styles.surface,
        {
          borderColor: theme.colors.border,
          borderRadius: theme.radius.xl,
          elevation: theme.elevation.low,
        },
        style,
      ]}
    >
      {children}
    </LiquidGlassView>
  );
}

const styles = StyleSheet.create({
  surface: {
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
});
