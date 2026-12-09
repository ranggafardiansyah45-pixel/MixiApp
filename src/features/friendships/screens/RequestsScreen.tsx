import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import { AppText, Avatar, Divider } from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import { useChatStore } from '../../chats';
import { useFriendship } from '../application/friendshipStore';
import { ReportSheet } from '../components/ReportSheet';
import type { MessageRequest, Person } from '../types';

type Tab = 'incoming' | 'sent' | 'messages';

type PillProps = {
  label: string;
  tone: 'primary' | 'neutral' | 'danger';
  onPress: () => void;
};

function Pill({ label, tone, onPress }: PillProps) {
  const theme = useTheme();
  const color =
    tone === 'primary'
      ? theme.colors.primary
      : tone === 'danger'
      ? theme.colors.status.danger
      : theme.colors.text.secondary;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.pill,
        {
          borderColor: tone === 'neutral' ? theme.colors.border : color,
          backgroundColor: tone === 'primary' ? color + '26' : 'transparent',
        },
      ]}>
      <AppText variant="caption" style={{ color, fontWeight: '700' }}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function RequestsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const friendship = useFriendship();
  const chat = useChatStore();

  const [tab, setTab] = useState<Tab>('incoming');
  const [reporting, setReporting] = useState<{
    person: Person;
    requestId: string;
  } | null>(null);

  const incoming = friendship.requests.filter(
    r => r.direction === 'incoming' && r.status === 'pending',
  );
  const sent = friendship.requests.filter(
    r => r.direction === 'outgoing' && r.status === 'pending',
  );
  const messages = friendship.messageRequests;

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'incoming', label: 'Friends', count: incoming.length },
    { key: 'sent', label: 'Sent', count: sent.length },
    { key: 'messages', label: 'Messages', count: messages.length },
  ];

  const acceptMessage = (request: MessageRequest) => {
    friendship.acceptMessageRequest(request.id);
    chat.recordMessage(
      { id: 'mr-' + request.person.id, name: request.person.name, isGroup: false },
      request.messages[request.messages.length - 1],
      request.time,
    );
    Alert.alert(
      'Request accepted',
      request.person.name +
        ' can now message you. You are not friends yet.',
    );
  };

  const confirmBlock = (person: Person) => {
    Alert.alert(
      'Block ' + person.name,
      'They will not be able to send requests, messages, or calls.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          style: 'destructive',
          onPress: () => friendship.blockUser(person),
        },
      ],
    );
  };

  const empty = (text: string) => (
    <AppText variant="body" tone="muted" style={styles.empty}>
      {text}
    </AppText>
  );

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: theme.colors.background,
          paddingTop: insets.top + theme.spacing.sm,
        },
      ]}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
          hitSlop={12}
          style={styles.side}>
          <AppText variant="title" tone="accent">
            ‹
          </AppText>
        </Pressable>
        <AppText variant="heading">Requests</AppText>
        <View style={styles.side} />
      </View>

      <LiquidGlassView glassType="regular" shape="pill" style={styles.segment}>
        {tabs.map(item => {
          const active = tab === item.key;
          return (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setTab(item.key)}
              style={[
                styles.segmentItem,
                {
                  backgroundColor: active
                    ? theme.colors.primary + '26'
                    : 'transparent',
                },
              ]}>
              <AppText
                variant="caption"
                tone={active ? 'accent' : 'secondary'}
                style={active ? styles.bold : undefined}>
                {item.label}
                {item.count > 0 ? ' · ' + item.count : ''}
              </AppText>
            </Pressable>
          );
        })}
      </LiquidGlassView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 24,
        }}>
        {tab === 'incoming'
          ? incoming.length === 0
            ? empty('No friend requests')
            : incoming.map(request => (
                <View key={request.id}>
                  <View style={styles.row}>
                    <Avatar name={request.person.name} size={48} />
                    <View style={styles.text}>
                      <AppText variant="body" numberOfLines={1}>
                        {request.person.name}
                      </AppText>
                      <AppText variant="caption" tone="muted" numberOfLines={1}>
                        @{request.person.username}
                      </AppText>
                    </View>
                    <Pill
                      label="Accept"
                      tone="primary"
                      onPress={() => friendship.acceptRequest(request.id)}
                    />
                    <View style={styles.gap} />
                    <Pill
                      label="Decline"
                      tone="neutral"
                      onPress={() => friendship.declineRequest(request.id)}
                    />
                  </View>
                  <Divider inset={62} />
                </View>
              ))
          : null}

        {tab === 'sent'
          ? sent.length === 0
            ? empty('No pending requests sent')
            : sent.map(request => (
                <View key={request.id}>
                  <View style={styles.row}>
                    <Avatar name={request.person.name} size={48} />
                    <View style={styles.text}>
                      <AppText variant="body" numberOfLines={1}>
                        {request.person.name}
                      </AppText>
                      <AppText variant="caption" tone="muted" numberOfLines={1}>
                        Pending · @{request.person.username}
                      </AppText>
                    </View>
                    <Pill
                      label="Cancel"
                      tone="neutral"
                      onPress={() => friendship.cancelRequest(request.id)}
                    />
                  </View>
                  <Divider inset={62} />
                </View>
              ))
          : null}

        {tab === 'messages'
          ? messages.length === 0
            ? empty('No message requests')
            : messages.map(request => (
                <LiquidGlassView
                  key={request.id}
                  glassType="regular"
                  shape="card"
                  style={styles.card}>
                  <View style={styles.row}>
                    <Avatar name={request.person.name} size={44} />
                    <View style={styles.text}>
                      <AppText variant="body" numberOfLines={1}>
                        {request.person.name}
                      </AppText>
                      <AppText variant="caption" tone="muted">
                        @{request.person.username} · {request.time}
                      </AppText>
                    </View>
                  </View>
                  {request.messages.map((message, index) => (
                    <AppText
                      key={index}
                      variant="body"
                      tone="secondary"
                      style={styles.preview}>
                      {message}
                    </AppText>
                  ))}
                  <View style={styles.actions}>
                    <Pill
                      label="Accept"
                      tone="primary"
                      onPress={() => acceptMessage(request)}
                    />
                    <Pill
                      label="Delete"
                      tone="neutral"
                      onPress={() =>
                        friendship.deleteMessageRequest(request.id)
                      }
                    />
                    <Pill
                      label="Block"
                      tone="danger"
                      onPress={() => confirmBlock(request.person)}
                    />
                    <Pill
                      label="Report"
                      tone="neutral"
                      onPress={() =>
                        setReporting({
                          person: request.person,
                          requestId: request.id,
                        })
                      }
                    />
                  </View>
                </LiquidGlassView>
              ))
          : null}
      </ScrollView>

      {reporting ? (
        <ReportSheet
          person={reporting.person}
          onClose={() => setReporting(null)}
          onReport={reason => {
            friendship.reportUser(reporting.person, reason, reporting.requestId);
            setReporting(null);
            Alert.alert('Report sent', 'Thank you. We will review this report.');
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bold: { fontWeight: '700' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  side: { width: 40, alignItems: 'flex-start' },
  segment: {
    flexDirection: 'row',
    padding: 4,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  segmentItem: {
    flex: 1,
    height: 38,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  text: { flex: 1, marginLeft: 12, marginRight: 8 },
  gap: { width: 6 },
  pill: {
    borderWidth: 1,
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  card: { padding: 12, marginTop: 10 },
  preview: { marginTop: 4, marginLeft: 56 },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    justifyContent: 'flex-end',
  },
  empty: { textAlign: 'center', marginTop: 48 },
});
