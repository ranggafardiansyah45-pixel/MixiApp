import type { CompositeNavigationProp } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type MainTabParamList = {
  Chats: undefined;
  Story: undefined;
  Call: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
  VerifyOtp: {
    target: string;
    purpose: 'register' | 'login';
  };
  ResetPassword: undefined;
  MainTabs: undefined;
  NewChat: undefined;
  Settings: undefined;
  Requests: undefined;
  Friends: undefined;
  StoryViewer: { userId: string };
  CreateStory: undefined;
  StoryArchive: undefined;
  NewGroup: { groupId?: string } | undefined;
  GroupInfo: { groupId: string };
  ActiveCall: undefined;
  ChatDetail: {
    conversationId: string;
    title: string;
    isGroup: boolean;
    isRequest?: boolean;
  };
};

export type ChatsScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Chats'>,
  NativeStackNavigationProp<RootStackParamList>
>;
