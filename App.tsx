import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppNavigator } from './src/app/navigation';
import { ChatStoreProvider } from './src/features/chats';
import { FriendshipProvider } from './src/features/friendships';
import { AuthProvider, ThemeProvider, useTheme } from './src/providers';

function ThemedStatusBar() {
  const theme = useTheme();
  return (
    <StatusBar
      barStyle={theme.mode === 'dark' ? 'light-content' : 'dark-content'}
    />
  );
}

function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <ChatStoreProvider>
            <FriendshipProvider>
              <ThemedStatusBar />
              <AppNavigator />
            </FriendshipProvider>
          </ChatStoreProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
