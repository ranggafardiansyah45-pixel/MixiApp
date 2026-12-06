import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppNavigator } from './src/app/navigation';
import { ThemeProvider } from './src/providers';

function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <StatusBar
          barStyle="light-content"
        />
        <AppNavigator />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
