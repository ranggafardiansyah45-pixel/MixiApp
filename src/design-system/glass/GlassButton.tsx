import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { LiquidGlassView } from '@sbaiahmed1/react-native-blur';
import { useTheme } from '../../providers';

type GlassButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
};

export function GlassButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
}: GlassButtonProps) {
  const theme = useTheme();

  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';
  const isGhost = variant === 'ghost';

  const labelColor = isPrimary
    ? theme.colors.textOnPrimary
    : theme.colors.text.primary;

  const content = loading ? (
    <ActivityIndicator
      size="small"
      color={labelColor}
    />
  ) : (
    <Text style={[styles.label, { color: labelColor }]}>
      {title}
    </Text>
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{
        disabled: disabled || loading,
        busy: loading,
      }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: isPrimary
            ? theme.colors.primary
            : 'transparent',
          borderColor: isGhost
            ? 'transparent'
            : theme.colors.border,
          borderRadius: theme.radius.full,
          borderWidth: isSecondary ? 0 : StyleSheet.hairlineWidth,
          opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
        },
        style,
      ]}
    >
      {isSecondary ? (
        <LiquidGlassView
          glassType="regular"
          glassTintColor={theme.colors.glass}
          glassOpacity={1}
          isInteractive={false}
          ignoreSafeArea={false}
          style={[
            styles.secondaryGlass,
            {
              borderColor: theme.colors.border,
              borderRadius: theme.radius.full,
            },
          ]}
        >
          {content}
        </LiquidGlassView>
      ) : (
        content
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 46,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  secondaryGlass: {
    width: '100%',
    minHeight: 46,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
});
