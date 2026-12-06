import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { spacing } from '../tokens';
import { GlassSurface } from './GlassSurface';

type GlassCardProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function GlassCard({ children, style }: GlassCardProps) {
  return (
    <GlassSurface
      style={[
        {
          padding: spacing.base,
        },
        style,
      ]}
    >
      {children}
    </GlassSurface>
  );
}
