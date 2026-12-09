import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppNavigator } from './src/app/navigation';
import { CallProvider } from './src/features/calls';
import { ChatStoreProvider } from './src/features/chats';
import { FriendshipProvider } from './src/features/friendships';
import { GroupProvider } from './src/features/groups';
import { StoryProvider } from './src/features/story';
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
              <GroupProvider>
                <StoryProvider>
                  <CallProvider>
                    <ThemedStatusBar />
                    <AppNavigator />
                  </CallProvider>
                </StoryProvider>
              </GroupProvider>
            </FriendshipProvider>
          </ChatStoreProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
