import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  NativeScrollEvent,
  NativeSyntheticEvent,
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
import { useGroups } from '../../groups';
import { ForwardSheet } from '../components/ForwardSheet';
import { MessageBubble, BubbleLayout } from '../components/MessageBubble';
import { MessageContextMenu } from '../components/MessageContextMenu';
import { SwipeToReply } from '../components/SwipeToReply';
import type { ChatItem } from '../types/chat';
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

const groupMessages: Message[] = [
  {
    id: 'g1',
    text: 'Welcome to the group!',
    time: '12.01',
    isMine: false,
    sender: 'Rangga',
  },
  {
    id: 'g2',
    text: "Who is joining tonight?",
    time: '12.10',
    isMine: false,
    sender: 'Sarah Amelia',
  },
  {
    id: 'g3',
    text: "Let's go!",
    time: '12.20',
    isMine: false,
    sender: 'Rangga',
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
  const groupStore = useGroups();
  const group = isGroup ? groupStore.getGroup(conversationId) : undefined;
  const hasLeft = Boolean(group && group.left);

  const [messages, setMessages] = useState<Message[]>(
    isRequest || !existing
      ? []
      : isGroup
      ? conversationId === '3'
        ? groupMessages
        : []
      : initialMessages,
  );
  const [draft, setDraft] = useState(existing ? existing.draft : '');
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [menu, setMenu] = useState<MenuState>(null);
  const [forwarding, setForwarding] = useState<Message | null>(null);
  const [sentInRequest, setSentInRequest] = useState(0);
  const [searching, setSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typing, setTyping] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);

  const listRef = useRef<FlatList<Message>>(null);
  const nearBottom = useRef(true);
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

  const searchTerm = searchQuery.trim().toLowerCase();
  const visible = useMemo(() => {
    if (searching && searchTerm) {
      return messages.filter(
        m => !m.deleted && m.text.toLowerCase().includes(searchTerm),
      );
    }
    return messages;
  }, [messages, searching, searchTerm]);

  const pinnedMessage = useMemo(() => {
    const list = messages.filter(m => m.pinned && !m.deleted);
    return list.length > 0 ? list[list.length - 1] : undefined;
  }, [messages]);

  const selectionMode = selectedIds.length > 0;
  const limitReached = isRequest && sentInRequest >= REQUEST_LIMIT;

  const setStatus = (id: string, status: MessageStatus) => {
    setMessages(prev => prev.map(m => (m.id === id ? { ...m, status } : m)));
  };

  const progress = (id: string, text: string, time: string, fail: boolean) => {
    timers.current.push(
      setTimeout(() => {
        if (fail) {
          setStatus(id, 'failed');
          return;
        }
        setStatus(id, 'sent');
        if (isRequest) {
          return;
        }
        storeRef.current.recordMessage(
          { id: conversationId, name: title, isGroup },
          text,
          time,
        );
        timers.current.push(setTimeout(() => setStatus(id, 'delivered'), 500));
        timers.current.push(setTimeout(() => setTyping(true), 900));
        timers.current.push(
          setTimeout(() => {
            setTyping(false);
            setStatus(id, 'read');
          }, 2200),
        );
      }, 500),
    );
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
      status: 'sending',
      replyToId: replyingTo ? replyingTo.id : undefined,
    };
    setMessages(prev => [...prev, message]);
    setDraft('');
    setReplyingTo(null);

    if (isRequest) {
      setSentInRequest(count => count + 1);
    }
    progress(id, text, time, text.toLowerCase().endsWith('#fail'));
  };

  const handleRetry = (message: Message) => {
    setStatus(message.id, 'sending');
    progress(message.id, message.text, message.time, false);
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

  const togglePinMessage = (message: Message) => {
    setMessages(prev =>
      prev.map(m => (m.id === message.id ? { ...m, pinned: !m.pinned } : m)),
    );
  };

  const forwardTo = (chat: ChatItem) => {
    if (!forwarding) {
      return;
    }
    storeRef.current.recordMessage(
      { id: chat.id, name: chat.name, isGroup: chat.isGroup },
      '↪ ' + forwarding.text,
      nowTime(),
    );
    setForwarding(null);
    Alert.alert('Forwarded', 'Message forwarded to ' + chat.name + '.');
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
              pinned: false,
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

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const distance =
      contentSize.height - layoutMeasurement.height - contentOffset.y;
    const far = distance > 240;
    nearBottom.current = !far;
    setShowScrollDown(far);
  };

  const scrollToLatest = () => {
    listRef.current?.scrollToEnd({ animated: true });
  };

  const closeSearch = () => {
    setSearching(false);
    setSearchQuery('');
  };

  const openInfo = () => {
    if (isGroup && group) {
      navigation.navigate('GroupInfo', { groupId: group.id });
    }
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
      <Pressable
        accessibilityRole="button"
        onPress={openInfo}
        style={styles.headerInfo}>
        <Avatar name={title} size={40} />
        <View style={styles.headerText}>
        <AppText variant="heading" numberOfLines={1}>
          {title}
        </AppText>
        <AppText variant="caption" tone={typing ? 'accent' : 'muted'}>
          {typing
            ? 'typing…'
            : isRequest
            ? 'Message request'
            : isGroup
            ? group
              ? group.members.length + ' members'
              : 'Group'
            : 'Online'}
        </AppText>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Search in chat"
        onPress={() => setSearching(true)}
        hitSlop={12}>
        <AppText variant="heading">🔍</AppText>
      </Pressable>
    </View>
  );

  const searchBar = searching ? (
    <View style={styles.searchRow}>
      <LiquidGlassView
        glassType="regular"
        shape="pill"
        style={styles.searchGlass}>
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search in chat"
          placeholderTextColor={theme.colors.text.muted}
          autoFocus
          autoCapitalize="none"
          style={[styles.searchInput, { color: theme.colors.text.primary }]}
        />
      </LiquidGlassView>
      <Pressable accessibilityRole="button" onPress={closeSearch} hitSlop={12}>
        <AppText variant="body" tone="accent" style={styles.bold}>
          Cancel
        </AppText>
      </Pressable>
    </View>
  ) : null;

  const pinnedBanner =
    pinnedMessage && !searching ? (
      <Pressable
        accessibilityRole="button"
        onPress={() => listRef.current?.scrollToItem({ item: pinnedMessage })}
        style={[
          styles.pinned,
          {
            backgroundColor: theme.colors.surfaceElevated,
            borderLeftColor: theme.colors.primary,
          },
        ]}>
        <AppText variant="caption" tone="accent" style={styles.bold}>
          📌 Pinned message
        </AppText>
        <AppText variant="caption" tone="secondary" numberOfLines={1}>
          {pinnedMessage.text}
        </AppText>
      </Pressable>
    ) : null;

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

  const canSend = draft.trim().length > 0 && !limitReached && !hasLeft;

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
      behavior="padding">
      <View
        style={{
          paddingTop: insets.top + theme.spacing.sm,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: theme.colors.divider,
        }}>
        {header}
      </View>

      {searchBar}
      {pinnedBanner}
      {requestBanner}

      <View style={styles.flex}>
        <FlatList
          ref={listRef}
          data={visible}
          extraData={selectedIds}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.list}
          onScroll={onScroll}
          scrollEventThrottle={100}
          onScrollToIndexFailed={() => {}}
          onContentSizeChange={() => {
            if (!searching && nearBottom.current) {
              listRef.current?.scrollToEnd({ animated: true });
            }
          }}
          ListEmptyComponent={
            searching && searchTerm ? (
              <AppText variant="body" tone="muted" style={styles.empty}>
                No messages found
              </AppText>
            ) : undefined
          }
          renderItem={({ item }) => (
            <SwipeToReply
              enabled={!selectionMode && !item.deleted && !searching}
              onReply={() => startReply(item)}>
              <MessageBubble
                message={item}
                replyTarget={
                  item.replyToId ? byId.get(item.replyToId) : undefined
                }
                peerName={title}
                selected={selectedIds.includes(item.id)}
                onPress={handlePress}
                onLongPress={handleLongPress}
                onRetry={handleRetry}
              />
            </SwipeToReply>
          )}
        />
        {showScrollDown ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Scroll to latest"
            onPress={scrollToLatest}
            style={styles.scrollDown}>
            <LiquidGlassView
              glassType="frosted"
              shape="circle"
              style={styles.scrollDownInner}>
              <AppText variant="heading" tone="accent">
                ↓
              </AppText>
            </LiquidGlassView>
          </Pressable>
        ) : null}
      </View>

      <View
        style={{
          paddingHorizontal: theme.spacing.md,
          paddingTop: theme.spacing.sm,
          paddingBottom: Math.max(insets.bottom, 10),
        }}>
        {contextBar}
        {limitReached || hasLeft ? (
          <LiquidGlassView glassType="regular" shape="card" style={styles.limitBox}>
            <AppText variant="caption" tone="secondary" style={styles.center}>
              {hasLeft
                ? 'You left this group.'
                : 'Message limit reached. You can continue after ' +
                  title +
                  ' accepts your request.'}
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
          onForward={m => setForwarding(m)}
          onPin={togglePinMessage}
          onEdit={startEdit}
          onSelect={m => setSelectedIds([m.id])}
          onDelete={m => deleteMessages([m.id])}
        />
      ) : null}

      {forwarding ? (
        <ForwardSheet
          message={forwarding}
          onClose={() => setForwarding(null)}
          onForward={forwardTo}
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
  empty: { textAlign: 'center', marginTop: 40 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 10,
  },
  headerSide: { width: 28, alignItems: 'flex-start' },
  headerInfo: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  headerCenter: { flex: 1, textAlign: 'center' },
  headerText: { flex: 1, marginLeft: 10 },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  searchGlass: { flex: 1, height: 42, marginRight: 12, justifyContent: 'center' },
  searchInput: { paddingHorizontal: 16, paddingVertical: 0, fontSize: 15 },
  pinned: {
    marginHorizontal: 12,
    marginTop: 10,
    borderLeftWidth: 3,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  banner: { marginHorizontal: 12, marginTop: 10, padding: 12 },
  list: { paddingVertical: 10 },
  scrollDown: { position: 'absolute', right: 16, bottom: 12 },
  scrollDownInner: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
