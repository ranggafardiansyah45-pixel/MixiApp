import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import { AppText, Avatar } from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import type { RootStackParamList } from '../../../app/navigation/types';
import { useChatStore } from '../application/chatStore';
import { MessageBubble, BubbleLayout } from '../components/MessageBubble';
import { MessageContextMenu } from '../components/MessageContextMenu';
import type { Message, MessageStatus } from '../types/message';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatDetail'>;

const REQUEST_LIMIT = 3;

const initialMessages: Message[] = [
  { id: '1', text: 'Hey, how are you?', time: '14.28', isMine: false },
  {
    id: '2',
    text: "I'm good! How about you?",
    time: '14.29',
    isMine: true,
    status: 'read',
  },
  {
    id: '3',
    text: 'Everything is going well. See you later!',
    time: '14.30',
    isMine: false,
  },
];

function nowTime() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return pad(d.getHours()) + '.' + pad(d.getMinutes());
}

type MenuState = { message: Message; layout: BubbleLayout } | null;

export function ChatDetailScreen({ navigation, route }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { conversationId, title, isGroup, isRequest = false } = route.params;
  const store = useChatStore();
  const existing = store.chats.find(chat => chat.id === conversationId);

  const [messages, setMessages] = useState<Message[]>(
    isRequest || !existing ? [] : initialMessages,
  );
  const [draft, setDraft] = useState(existing ? existing.draft : '');
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [menu, setMenu] = useState<MenuState>(null);
  const [sentInRequest, setSentInRequest] = useState(0);

  const listRef = useRef<FlatList<Message>>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const storeRef = useRef(store);
  storeRef.current = store;
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const editingRef = useRef<string | null>(editingId);
  editingRef.current = editingId;

  useEffect(() => {
    if (!isRequest) {
      storeRef.current.markRead(conversationId);
    }
  }, [conversationId, isRequest]);

  useEffect(() => {
    return () => {
      if (!isRequest) {
        const value = editingRef.current ? '' : draftRef.current;
        storeRef.current.setDraft(conversationId, value);
      }
    };
  }, [conversationId, isRequest]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
    };
  }, []);

  const byId = useMemo(() => {
    const map = new Map<string, Message>();
    messages.forEach(m => map.set(m.id, m));
    return map;
  }, [messages]);

  const selectionMode = selectedIds.length > 0;
  const limitReached = isRequest && sentInRequest >= REQUEST_LIMIT;

  const setStatus = (id: string, status: MessageStatus) => {
    setMessages(prev => prev.map(m => (m.id === id ? { ...m, status } : m)));
  };

  const handleSend = () => {
    const text = draft.trim();
    if (!text || limitReached) {
      return;
    }

    if (editingId) {
      setMessages(prev =>
        prev.map(m => (m.id === editingId ? { ...m, text, edited: true } : m)),
      );
      setEditingId(null);
      setDraft('');
      return;
    }

    const id = String(Date.now());
    const time = nowTime();
    const message: Message = {
      id,
      text,
      time,
      isMine: true,
      status: 'sent',
      replyToId: replyingTo ? replyingTo.id : undefined,
    };
    setMessages(prev => [...prev, message]);
    setDraft('');
    setReplyingTo(null);

    if (isRequest) {
      setSentInRequest(count => count + 1);
      return;
    }

    storeRef.current.recordMessage(
      { id: conversationId, name: title, isGroup },
      text,
      time,
    );
    timers.current.push(setTimeout(() => setStatus(id, 'delivered'), 900));
    timers.current.push(setTimeout(() => setStatus(id, 'read'), 2200));
  };

  const cancelContext = () => {
    if (editingId) {
      setDraft('');
    }
    setEditingId(null);
    setReplyingTo(null);
  };

  const startReply = (message: Message) => {
    setEditingId(null);
    setReplyingTo(message);
  };

  const startEdit = (message: Message) => {
    setReplyingTo(null);
    setEditingId(message.id);
    setDraft(message.text);
  };

  const react = (message: Message, emoji: string) => {
    setMessages(prev =>
      prev.map(m => {
        if (m.id !== message.id) {
          return m;
        }
        const current = m.reactions ?? [];
        return {
          ...m,
          reactions: current.includes(emoji)
            ? current.filter(e => e !== emoji)
            : [...current, emoji],
        };
      }),
    );
  };

  const deleteMessages = (ids: string[]) => {
    setMessages(prev =>
      prev.flatMap(m => {
        if (!ids.includes(m.id)) {
          return [m];
        }
        if (m.isMine && !m.deleted) {
          return [
            {
              ...m,
              deleted: true,
              reactions: [],
              replyToId: undefined,
            },
          ];
        }
        return [];
      }),
    );
    if (editingId && ids.includes(editingId)) {
      cancelContext();
    }
    setSelectedIds([]);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id],
    );
  };

  const handlePress = (message: Message) => {
    if (selectionMode) {
      toggleSelect(message.id);
    }
  };

  const handleLongPress = (message: Message, layout: BubbleLayout) => {
    if (selectionMode) {
      toggleSelect(message.id);
      return;
    }
    setMenu({ message, layout });
  };

  const header = selectionMode ? (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        onPress={() => setSelectedIds([])}
        hitSlop={12}
        style={styles.headerSide}>
        <AppText variant="heading" tone="accent">
          ✕
        </AppText>
      </Pressable>
      <AppText variant="heading" style={styles.headerCenter}>
        {selectedIds.length} selected
      </AppText>
      <Pressable
        accessibilityRole="button"
        onPress={() => deleteMessages(selectedIds)}
        hitSlop={12}>
        <AppText
          variant="body"
          style={{ color: theme.colors.status.danger, fontWeight: '700' }}>
          Delete
        </AppText>
      </Pressable>
    </View>
  ) : (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={() => navigation.goBack()}
        hitSlop={12}
        style={styles.headerSide}>
        <AppText variant="title" tone="accent">
          ‹
        </AppText>
      </Pressable>
      <Avatar name={title} size={40} />
      <View style={styles.headerText}>
        <AppText variant="heading" numberOfLines={1}>
          {title}
        </AppText>
        <AppText variant="caption" tone="muted">
          {isRequest ? 'Message request' : isGroup ? 'Group' : 'Online'}
        </AppText>
      </View>
    </View>
  );

  const requestBanner = isRequest ? (
    <LiquidGlassView glassType="regular" shape="card" style={styles.banner}>
      <AppText variant="caption" tone="accent" style={styles.bold}>
        Message request
      </AppText>
      <AppText variant="caption" tone="secondary">
        {title} has not accepted yet. You can send{' '}
        {Math.max(0, REQUEST_LIMIT - sentInRequest)} more text message(s).
        Media and calls are not allowed.
      </AppText>
    </LiquidGlassView>
  ) : null;

  const contextBar =
    replyingTo || editingId ? (
      <View
        style={[
          styles.contextBar,
          {
            backgroundColor: theme.colors.surfaceElevated,
            borderLeftColor: theme.colors.primary,
          },
        ]}>
        <View style={styles.flex}>
          <AppText variant="caption" tone="accent" style={styles.bold}>
            {editingId
              ? 'Editing message'
              : 'Replying to ' + (replyingTo?.isMine ? 'yourself' : title)}
          </AppText>
          {replyingTo ? (
            <AppText variant="caption" tone="secondary" numberOfLines={1}>
              {replyingTo.text}
            </AppText>
          ) : null}
        </View>
        <Pressable accessibilityRole="button" onPress={cancelContext} hitSlop={12}>
          <AppText variant="heading" tone="muted">
            ✕
          </AppText>
        </Pressable>
      </View>
    ) : null;

  const canSend = draft.trim().length > 0 && !limitReached;

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View
        style={{
          paddingTop: insets.top + theme.spacing.sm,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: theme.colors.divider,
        }}>
        {header}
      </View>

      {requestBanner}

      <FlatList
        ref={listRef}
        data={messages}
        extraData={selectedIds}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        onContentSizeChange={() =>
          listRef.current?.scrollToEnd({ animated: true })
        }
        renderItem={({ item }) => (
          <MessageBubble
            message={item}
            replyTarget={item.replyToId ? byId.get(item.replyToId) : undefined}
            peerName={title}
            selected={selectedIds.includes(item.id)}
            onPress={handlePress}
            onLongPress={handleLongPress}
          />
        )}
      />

      <View
        style={{
          paddingHorizontal: theme.spacing.md,
          paddingTop: theme.spacing.sm,
          paddingBottom: Math.max(insets.bottom, 10),
        }}>
        {contextBar}
        {limitReached ? (
          <LiquidGlassView glassType="regular" shape="card" style={styles.limitBox}>
            <AppText variant="caption" tone="secondary" style={styles.center}>
              Message limit reached. You can continue after {title} accepts
              your request.
            </AppText>
          </LiquidGlassView>
        ) : (
          <View style={styles.composerRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Attach"
              onPress={() =>
                Alert.alert(
                  'Attachment',
                  isRequest
                    ? 'Media is not allowed until your request is accepted.'
                    : 'The media picker will be connected in the Media module.',
                )
              }>
              <LiquidGlassView
                glassType="regular"
                shape="circle"
                style={styles.circle}>
                <AppText variant="heading" tone="accent">
                  +
                </AppText>
              </LiquidGlassView>
            </Pressable>

            <LiquidGlassView
              glassType="regular"
              shape="pill"
              style={styles.inputGlass}>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder="Message"
                placeholderTextColor={theme.colors.text.muted}
                multiline
                style={[styles.input, { color: theme.colors.text.primary }]}
              />
            </LiquidGlassView>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Send"
              disabled={!canSend}
              onPress={handleSend}
              style={[
                styles.circle,
                {
                  backgroundColor: theme.colors.primary,
                  opacity: canSend ? 1 : 0.45,
                },
              ]}>
              <AppText variant="heading" tone="onPrimary">
                {editingId ? '✓' : '➤'}
              </AppText>
            </Pressable>
          </View>
        )}
      </View>

      {menu ? (
        <MessageContextMenu
          message={menu.message}
          layout={menu.layout}
          replyTarget={
            menu.message.replyToId ? byId.get(menu.message.replyToId) : undefined
          }
          peerName={title}
          onClose={() => setMenu(null)}
          onReact={react}
          onReply={startReply}
          onEdit={startEdit}
          onSelect={m => setSelectedIds([m.id])}
          onDelete={m => deleteMessages([m.id])}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  bold: { fontWeight: '700' },
  center: { textAlign: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 10,
  },
  headerSide: { width: 28, alignItems: 'flex-start' },
  headerCenter: { flex: 1, textAlign: 'center' },
  headerText: { flex: 1, marginLeft: 10 },
  banner: { marginHorizontal: 12, marginTop: 10, padding: 12 },
  list: { paddingVertical: 10 },
  contextBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 3,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 8,
  },
  limitBox: { padding: 14 },
  composerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputGlass: {
    flex: 1,
    minHeight: 44,
    marginHorizontal: 8,
    justifyContent: 'center',
  },
  input: {
    maxHeight: 120,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    textAlignVertical: 'center',
  },
});
