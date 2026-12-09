import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from '../../providers';
import { CallBanner } from '../../features/calls';
import { ChatsScreen } from '../../features/chats/screens/ChatsScreen';
import { StoryScreen } from '../../features/story/screens/StoryScreen';
import { CallsScreen } from '../../features/calls/screens/CallsScreen';
import { ProfileScreen } from '../../features/profile/screens/ProfileScreen';
import { GlassTabBar } from './GlassTabBar';
import { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabNavigator() {
  const theme = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <CallBanner />
      <Tab.Navigator
        initialRouteName="Chats"
        tabBar={props => <GlassTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Tab.Screen name="Chats" component={ChatsScreen} />
        <Tab.Screen name="Story" component={StoryScreen} />
        <Tab.Screen name="Call" component={CallsScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
      </Tab.Navigator>
    </View>
  );
}
