import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { MainTabNavigator } from './MainTabNavigator';
import { ChatDetailScreen } from '../../features/chats/screens/ChatDetailScreen';
import { NewChatScreen } from '../../features/contacts';
import { SettingsScreen } from '../../features/settings';
import { FriendsScreen, RequestsScreen } from '../../features/friendships';
import {
  CreateStoryScreen,
  StoryArchiveScreen,
  StoryViewerScreen,
} from '../../features/story';
import { GroupInfoScreen, NewGroupScreen } from '../../features/groups';
import { ActiveCallScreen } from '../../features/calls';
import {
  LoginScreen,
  RegisterScreen,
  ResetPasswordScreen,
  SplashScreen,
  VerifyOtpScreen,
} from '../../features/authentication';
import { useAuth } from '../../providers';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootStackNavigator() {
  const { status } = useAuth();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {status === 'loading' ? (
        <Stack.Screen
          name="Splash"
          component={SplashScreen}
          options={{ animation: 'fade' }}
        />
      ) : status === 'signedOut' ? (
        <>
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ animation: 'fade' }}
          />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="VerifyOtp"
            component={VerifyOtpScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="ResetPassword"
            component={ResetPasswordScreen}
            options={{ animation: 'slide_from_right' }}
          />
        </>
      ) : (
        <>
          <Stack.Screen name="MainTabs" component={MainTabNavigator} />
          <Stack.Screen
            name="ActiveCall"
            component={ActiveCallScreen}
            options={{ animation: 'fade', gestureEnabled: false }}
          />
          <Stack.Screen
            name="NewGroup"
            component={NewGroupScreen}
            options={{ animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="GroupInfo"
            component={GroupInfoScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="StoryViewer"
            component={StoryViewerScreen}
            options={{ animation: 'fade' }}
          />
          <Stack.Screen
            name="CreateStory"
            component={CreateStoryScreen}
            options={{ animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="StoryArchive"
            component={StoryArchiveScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="Requests"
            component={RequestsScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="Friends"
            component={FriendsScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="NewChat"
            component={NewChatScreen}
            options={{ animation: 'slide_from_bottom', gestureEnabled: true }}
          />
          <Stack.Screen
            name="ChatDetail"
            component={ChatDetailScreen}
            options={{ animation: 'slide_from_right', gestureEnabled: true }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
