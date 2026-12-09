import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import {
  AppText,
  Avatar,
  Divider,
  Input,
} from '../../../design-system/components';
import { GlassButton } from '../../../design-system/glass/GlassButton';
import type { RootStackParamList } from '../../../app/navigation/types';
import { useChatStore } from '../../chats';
import { useFriendship } from '../../friendships';
import { useGroups } from '../application/groupStore';

type Props = NativeStackScreenProps<RootStackParamList, 'NewGroup'>;

function nowTime() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return pad(d.getHours()) + '.' + pad(d.getMinutes());
}

export function NewGroupScreen({ navigation, route }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const groupId = route.params ? route.params.groupId : undefined;
  const groups = useGroups();
  const friendship = useFriendship();
  const chat = useChatStore();

  const existing = groupId ? groups.getGroup(groupId) : undefined;
  const existingIds = existing ? existing.members.map(m => m.id) : [];

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState('');

  const candidates = friendship.friends.filter(
    f => !friendship.isBlocked(f.id) && !existingIds.includes(f.id),
  );

  const toggle = (id: string) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id],
    );
  };

  const chosen = candidates.filter(c => selected.includes(c.id));
  const canSubmit = groupId
    ? chosen.length > 0
    : name.trim().length >= 2 && chosen.length > 0;

  const submit = () => {
    if (!canSubmit) {
      setError(
        groupId
          ? 'Select at least one person'
          : 'Enter a group name and select at least one person',
      );
      return;
    }
    if (groupId) {
      groups.addMembers(groupId, chosen);
      navigation.goBack();
      return;
    }
    const id = groups.createGroup(name.trim(), description.trim(), chosen);
    chat.recordMessage(
      { id, name: name.trim(), isGroup: true },
      'You created the group',
      nowTime(),
    );
    navigation.replace('ChatDetail', {
      conversationId: id,
      title: name.trim(),
      isGroup: true,
    });
  };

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
        <AppText variant="heading">
          {groupId ? 'Add members' : 'New group'}
        </AppText>
        <View style={styles.side} />
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 24,
        }}>
        {!groupId ? (
          <View>
            <Input
              label="Group name"
              value={name}
              onChangeText={setName}
              placeholder="Group name"
              maxLength={40}
              containerStyle={styles.field}
            />
            <Input
              label="Description (optional)"
              value={description}
              onChangeText={setDescription}
              placeholder="What is this group about?"
              maxLength={120}
              containerStyle={styles.field}
            />
          </View>
        ) : null}

        <AppText variant="caption" tone="muted" style={styles.section}>
          {groupId ? 'FRIENDS' : 'ADD MEMBERS'}
          {chosen.length > 0 ? ' · ' + chosen.length + ' selected' : ''}
        </AppText>

        {candidates.length === 0 ? (
          <AppText variant="body" tone="muted" style={styles.empty}>
            No friends available to add
          </AppText>
        ) : (
          candidates.map(person => {
            const active = selected.includes(person.id);
            return (
              <View key={person.id}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: active }}
                  onPress={() => toggle(person.id)}
                  style={styles.row}>
                  <Avatar name={person.name} size={44} />
                  <View style={styles.text}>
                    <AppText variant="body" numberOfLines={1}>
                      {person.name}
                    </AppText>
                    <AppText variant="caption" tone="muted" numberOfLines={1}>
                      @{person.username}
                    </AppText>
                  </View>
                  <View
                    style={[
                      styles.check,
                      {
                        borderColor: active
                          ? theme.colors.primary
                          : theme.colors.border,
                        backgroundColor: active
                          ? theme.colors.primary
                          : 'transparent',
                      },
                    ]}>
                    {active ? (
                      <AppText variant="caption" tone="onPrimary">
                        ✓
                      </AppText>
                    ) : null}
                  </View>
                </Pressable>
                <Divider inset={58} />
              </View>
            );
          })
        )}

        {error ? (
          <AppText
            variant="caption"
            style={[styles.error, { color: theme.colors.status.danger }]}>
            {error}
          </AppText>
        ) : null}

        <GlassButton
          title={groupId ? 'Add to group' : 'Create group'}
          onPress={submit}
          style={styles.primary}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  side: { width: 40, alignItems: 'flex-start' },
  field: { marginBottom: 14 },
  section: { marginTop: 8, marginBottom: 6, letterSpacing: 0.6 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  text: { flex: 1, marginLeft: 12 },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { textAlign: 'center', marginTop: 32 },
  error: { marginTop: 12 },
  primary: { marginTop: 20 },
});
