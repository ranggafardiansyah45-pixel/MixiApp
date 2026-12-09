import React, { useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import {
  AppText,
  Avatar,
  Divider,
  ListRow,
} from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import type { RootStackParamList } from '../../../app/navigation/types';
import { useCalls } from '../application/callStore';
import { CallDetailsSheet } from '../components/CallDetailsSheet';
import { NewCallSheet } from '../components/NewCallSheet';
import type { CallKind, CallRecord } from '../types';

type Filter = 'All' | 'Missed';
const FILTERS: Filter[] = ['All', 'Missed'];

function formatDuration(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m + ':' + String(s).padStart(2, '0');
}

export function CallsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const calls = useCalls();

  const [filter, setFilter] = useState<Filter>('All');
  const [details, setDetails] = useState<CallRecord | null>(null);
  const [newCall, setNewCall] = useState(false);

  const data =
    filter === 'Missed'
      ? calls.history.filter(r => r.result === 'missed')
      : calls.history;

  const begin = (name: string, kind: CallKind, participants?: string[]) => {
    setDetails(null);
    setNewCall(false);
    if (calls.inCall) {
      Alert.alert('Already in a call', 'Return to your current call first.');
      navigation.navigate('ActiveCall');
      return;
    }
    calls.startCall(name, kind, participants);
    navigation.navigate('ActiveCall');
  };

  const demoIncoming = () => {
    if (calls.inCall) {
      navigation.navigate('ActiveCall');
      return;
    }
    calls.receiveCall('Sarah Amelia', 'voice');
    navigation.navigate('ActiveCall');
  };

  const header = (
    <View>
      <View style={styles.topRow}>
        <AppText variant="title">Calls</AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New call"
          onPress={() => setNewCall(true)}>
          <LiquidGlassView
            glassType="frosted"
            shape="circle"
            style={styles.addButton}>
            <AppText variant="heading" tone="accent">
              📞
            </AppText>
          </LiquidGlassView>
        </Pressable>
      </View>
      <View style={styles.chips}>
        {FILTERS.map(item => {
          const active = filter === item;
          return (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setFilter(item)}
              style={[
                styles.chip,
                {
                  backgroundColor: active
                    ? theme.colors.primary + '26'
                    : 'transparent',
                  borderColor: active
                    ? theme.colors.primary
                    : theme.colors.border,
                },
              ]}>
              <AppText
                variant="caption"
                tone={active ? 'accent' : 'secondary'}
                style={active ? styles.bold : undefined}>
                {item}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={data}
        keyExtractor={item => item.id}
        ListHeaderComponent={header}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 24 }}
        ListEmptyComponent={
          <AppText variant="body" tone="muted" style={styles.empty}>
            No calls
          </AppText>
        }
        ListFooterComponent={
          <LiquidGlassView glassType="regular" shape="card" style={styles.demo}>
            <ListRow
              icon="🔔"
              title="Demo: simulate incoming call"
              onPress={demoIncoming}
            />
          </LiquidGlassView>
        }
        renderItem={({ item }) => {
          const missed = item.result === 'missed';
          return (
            <View>
              <Pressable
                accessibilityRole="button"
                onPress={() => setDetails(item)}
                style={styles.row}>
                <Avatar name={item.name} size={48} />
                <View style={styles.text}>
                  <AppText
                    variant="body"
                    numberOfLines={1}
                    style={
                      missed ? { color: theme.colors.status.danger } : undefined
                    }>
                    {item.name}
                  </AppText>
                  <AppText variant="caption" tone="muted" numberOfLines={1}>
                    {item.direction === 'incoming' ? '↙' : '↗'}{' '}
                    {item.kind === 'video' ? 'Video' : 'Voice'} · {item.time}
                    {item.duration > 0
                      ? ' · ' + formatDuration(item.duration)
                      : ''}
                  </AppText>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={'Call ' + item.name}
                  onPress={() =>
                    begin(item.name, item.kind, item.participants)
                  }
                  hitSlop={8}>
                  <AppText variant="heading">
                    {item.kind === 'video' ? '🎥' : '📞'}
                  </AppText>
                </Pressable>
              </Pressable>
              <Divider inset={80} />
            </View>
          );
        }}
      />

      {details ? (
        <CallDetailsSheet
          record={details}
          onClose={() => setDetails(null)}
          onCall={kind => begin(details.name, kind, details.participants)}
        />
      ) : null}

      {newCall ? (
        <NewCallSheet onClose={() => setNewCall(false)} onStart={begin} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bold: { fontWeight: '700' },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  addButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chips: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 8 },
  chip: {
    borderWidth: 1,
    borderRadius: 9999,
    paddingHorizontal: 16,
    paddingVertical: 7,
    marginRight: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  text: { flex: 1, marginLeft: 14, marginRight: 8 },
  empty: { textAlign: 'center', marginTop: 40 },
  demo: { marginHorizontal: 16, marginTop: 24 },
});
