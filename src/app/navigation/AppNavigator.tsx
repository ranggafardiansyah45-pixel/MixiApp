import React from 'react';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { RootStackNavigator } from './RootStackNavigator';
import { useTheme } from '../../providers';

export function AppNavigator() {
  const theme = useTheme();

  const navTheme = {
    ...DefaultTheme,
    dark: theme.mode === 'dark',
    colors: {
      ...DefaultTheme.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.text.primary,
      border: theme.colors.border,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <RootStackNavigator />
    </NavigationContainer>
  );
}
