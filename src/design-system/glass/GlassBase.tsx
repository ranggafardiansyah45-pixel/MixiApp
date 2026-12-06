import React from 'react';
import { View, ViewProps } from 'react-native';

type Props = ViewProps & {
  glassType?: string;
  glassTintColor?: string;
  glassOpacity?: number;
  isInteractive?: boolean;
  ignoreSafeArea?: boolean;
};

export function LiquidGlassView({
  glassType,
  glassTintColor,
  glassOpacity,
  isInteractive,
  ignoreSafeArea,
  style,
  ...rest
}: Props) {
  return <View {...rest} style={[{ backgroundColor: glassTintColor }, style]} />;
}
