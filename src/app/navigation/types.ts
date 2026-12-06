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
  MainTabs: undefined;
  NewChat: undefined;
  ChatDetail: {
    conversationId: string;
    title: string;
    isGroup: boolean;
  };
};

export type ChatsScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Chats'>,
  NativeStackNavigationProp<RootStackParamList>
>;
