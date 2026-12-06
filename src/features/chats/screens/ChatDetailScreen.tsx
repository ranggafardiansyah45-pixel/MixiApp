import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { GlassSurface } from '../../../design-system/glass';
import { useTheme } from '../../../providers';
import type { RootStackParamList } from '../../../app/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatDetail'>;

type Message = {
  id: string;
  text: string;
  time: string;
  isMine: boolean;
};

const initialMessages: Message[] = [
  {
    id: '1',
    text: 'Hey, how are you?',
    time: '14.28',
    isMine: false,
  },
  {
    id: '2',
    text: "I'm good! How about you?",
    time: '14.29',
    isMine: true,
  },
  {
    id: '3',
    text: 'Everything is going well. See you later!',
    time: '14.30',
    isMine: false,
  },
];

export function ChatDetailScreen({ navigation, route }: Props) {
  const theme = useTheme();
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState('');

  const handleSend = () => {
    const text = draft.trim();

    if (!text) {
      return;
    }

    const newMessage: Message = {
      id: `${Date.now()}`,
      text,
      time: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      isMine: true,
    };

    setMessages(current => [...current, newMessage]);
    setDraft('');
  };

  return (
    <KeyboardAvoidingView
      style={[
        styles.container,
        { backgroundColor: theme.colors.background },
      ]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
    >
      <View
        style={[
          styles.header,
          { borderBottomColor: theme.colors.border },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kembali ke daftar chat"
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={[styles.backIcon, { color: theme.colors.iceBlue }]}>
            ‹
          </Text>
        </Pressable>

        <View style={styles.headerDetails}>
          <Text
            numberOfLines={1}
            style={[
              styles.headerTitle,
              { color: theme.colors.text.primary },
            ]}
          >
            {route.params.title}
          </Text>

          <Text
            style={[
              styles.headerSubtitle,
              { color: theme.colors.text.muted },
            ]}
          >
            {route.params.isGroup ? 'Group conversation' : 'Private conversation'}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Informasi percakapan"
          style={styles.moreButton}
        >
          <Text style={[styles.moreIcon, { color: theme.colors.text.primary }]}>
            ⋯
          </Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.messageArea}
        contentContainerStyle={styles.messageContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {messages.map(message => (
          <View
            key={message.id}
            style={[
              styles.messageRow,
              message.isMine ? styles.myMessageRow : styles.theirMessageRow,
            ]}
          >
            <View
              style={[
                styles.messageBubble,
                {
                  backgroundColor: message.isMine
                    ? theme.colors.primary
                    : theme.colors.surfaceElevated,
                  borderColor: message.isMine
                    ? theme.colors.primary
                    : theme.colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.messageText,
                  message.isMine
                    ? { color: theme.colors.textOnPrimary }
                    : { color: theme.colors.text.primary },
                ]}
              >
                {message.text}
              </Text>

              <Text
                style={[
                  styles.messageTime,
                  message.isMine
                    ? { color: theme.colors.message.outgoingTime }
                    : { color: theme.colors.text.muted },
                ]}
              >
                {message.time}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <View
        style={[
          styles.composerContainer,
          { borderTopColor: theme.colors.border },
        ]}
      >
        <GlassSurface style={styles.composer}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Write a message..."
            placeholderTextColor={theme.colors.text.muted}
            style={[
              styles.input,
              { color: theme.colors.text.primary },
            ]}
            multiline
            maxLength={4000}
          />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Kirim pesan"
            disabled={!draft.trim()}
            onPress={handleSend}
            style={[
              styles.sendButton,
              {
                backgroundColor: draft.trim()
                  ? theme.colors.primary
                  : theme.colors.surfaceElevated,
              },
            ]}
          >
            <Text style={[styles.sendIcon, { color: theme.colors.textOnPrimary }]}>↑</Text>
          </Pressable>
        </GlassSurface>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backButton: {
    width: 40,
    height: 44,
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 38,
    lineHeight: 42,
  },
  headerDetails: {
    flex: 1,
    minWidth: 0,
    marginLeft: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 11,
    marginTop: 3,
  },
  moreButton: {
    width: 40,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreIcon: {
    fontSize: 26,
    fontWeight: '700',
  },
  messageArea: {
    flex: 1,
  },
  messageContent: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 14,
  },
  messageRow: {
    width: '100%',
    flexDirection: 'row',
  },
  myMessageRow: {
    justifyContent: 'flex-end',
  },
  theirMessageRow: {
    justifyContent: 'flex-start',
  },
  messageBubble: {
    maxWidth: '82%',
    minWidth: 90,
    paddingHorizontal: 14,
    paddingTop: 11,
    paddingBottom: 8,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 21,
  },
  otherMessageText: {},
  messageTime: {
    fontSize: 10,
    textAlign: 'right',
    marginTop: 5,
  },
  otherMessageTime: {},
  composerContainer: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  composer: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 6,
    borderRadius: 26,
  },
  input: {
    flex: 1,
    maxHeight: 110,
    minHeight: 40,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 14,
  },
  sendButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendIcon: {
    fontSize: 23,
    fontWeight: '700',
    marginTop: -2,
  },
});
