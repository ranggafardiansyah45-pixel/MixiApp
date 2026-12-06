import React, { useState } from 'react';
import {
  StyleProp,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../providers';

type InputProps = TextInputProps & {
  label?: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
};

export function Input({
  label,
  error,
  containerStyle,
  onFocus,
  onBlur,
  style,
  ...rest
}: InputProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? theme.colors.status.danger
    : focused
    ? theme.colors.primary
    : theme.colors.border;

  return (
    <View style={containerStyle}>
      {label ? (
        <Text
          style={{
            color: theme.colors.text.secondary,
            fontSize: theme.typography.size.small,
            fontWeight: theme.typography.weight.medium,
            marginBottom: theme.spacing.xs + 2,
          }}>
          {label}
        </Text>
      ) : null}
      <TextInput
        {...rest}
        placeholderTextColor={theme.colors.text.muted}
        onFocus={e => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={e => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          {
            height: 48,
            borderWidth: 1,
            borderRadius: theme.radius.lg,
            paddingHorizontal: theme.spacing.base,
            fontSize: theme.typography.size.medium,
            color: theme.colors.text.primary,
            backgroundColor: theme.colors.surfaceElevated,
            borderColor,
          },
          style,
        ]}
      />
      {error ? (
        <Text
          style={{
            color: theme.colors.status.danger,
            fontSize: theme.typography.size.small,
            marginTop: theme.spacing.xs,
          }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
