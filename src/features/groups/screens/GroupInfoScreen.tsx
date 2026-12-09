import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import {
  AppText,
  Avatar,
  Divider,
  Input,
  ListRow,
} from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import type { RootStackParamList } from '../../../app/navigation/types';
import { useGroups } from '../application/groupStore';
import type { GroupMember } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'GroupInfo'>;

export function GroupInfoScreen({ navigation, route }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const groups = useGroups();
  const { groupId } = route.params;
  const group = groups.getGroup(groupId);
  const admin = groups.isAdmin(groupId);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(group ? group.name : '');
  const [description, setDescription] = useState(group ? group.description : '');

  if (!group) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
        <AppText variant="body" tone="muted" style={styles.empty}>
          Group not found
        </AppText>
      </View>
    );
  }

  const link = 'https://mixi.app/g/' + group.inviteCode;

  const saveInfo = () => {
    if (name.trim().length < 2) {
      Alert.alert('Group name', 'Enter at least 2 characters.');
      return;
    }
    groups.updateInfo(group.id, name.trim(), description.trim());
    setEditing(false);
  };

  const manageMember = (member: GroupMember) => {
    if (!admin || member.id === 'me') {
      return;
    }
    Alert.alert(member.name, 'Manage member', [
      {
        text: member.role === 'admin' ? 'Remove admin' : 'Make admin',
        onPress: () =>
          groups.setRole(
            group.id,
            member.id,
            member.role === 'admin' ? 'member' : 'admin',
          ),
      },
      {
        text: 'Remove from group',
        style: 'destructive',
        onPress: () => groups.removeMember(group.id, member.id),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const confirmLeave = () => {
    Alert.alert('Leave group', 'You will no longer be able to send messages.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Leave',
        style: 'destructive',
        onPress: () => groups.leaveGroup(group.id),
      },
    ]);
  };

  const shareLink = () => {
    Share.share({ message: 'Join my group on MixiApp: ' + link }).catch(
      () => {},
    );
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
        <AppText variant="heading">Group info</AppText>
        {admin && !editing ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => setEditing(true)}
            hitSlop={12}
            style={[styles.side, styles.right]}>
            <AppText variant="body" tone="accent" style={styles.bold}>
              Edit
            </AppText>
          </Pressable>
        ) : (
          <View style={styles.side} />
        )}
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 24,
        }}>
        <LiquidGlassView glassType="frosted" shape="panel" style={styles.hero}>
          <Avatar name={group.name} size={88} />
          {editing ? (
            <View style={styles.editBox}>
              <Input
                label="Group name"
                value={name}
                onChangeText={setName}
                maxLength={40}
                containerStyle={styles.field}
              />
              <Input
                label="Description"
                value={description}
                onChangeText={setDescription}
                maxLength={120}
                containerStyle={styles.field}
              />
              <View style={styles.editActions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setName(group.name);
                    setDescription(group.description);
                    setEditing(false);
                  }}
                  style={[styles.pill, { borderColor: theme.colors.border }]}>
                  <AppText variant="caption" tone="secondary" style={styles.bold}>
                    Cancel
                  </AppText>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={saveInfo}
                  style={[
                    styles.pill,
                    styles.gap,
                    {
                      borderColor: theme.colors.primary,
                      backgroundColor: theme.colors.primary + '26',
                    },
                  ]}>
                  <AppText variant="caption" tone="accent" style={styles.bold}>
                    Save
                  </AppText>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.heroText}>
              <AppText variant="heading">{group.name}</AppText>
              <AppText variant="caption" tone="muted">
                Group · {group.members.length} members
              </AppText>
              {group.description ? (
                <AppText variant="body" tone="secondary" style={styles.desc}>
                  {group.description}
                </AppText>
              ) : null}
            </View>
          )}
        </LiquidGlassView>

        {group.left ? (
          <AppText variant="caption" tone="muted" style={styles.left}>
            You left this group.
          </AppText>
        ) : (
          <LiquidGlassView glassType="regular" shape="card" style={styles.card}>
            <ListRow
              icon="🔗"
              title="Invite link"
              value={'…/g/' + group.inviteCode}
              onPress={shareLink}
            />
            {admin ? (
              <View>
                <Divider inset={62} />
                <ListRow
                  icon="♻"
                  title="Reset invite link"
                  onPress={() => groups.resetInvite(group.id)}
                />
              </View>
            ) : null}
            <Divider inset={62} />
            <ListRow
              icon="🔕"
              title="Mute notifications"
              value={group.muted ? 'On' : 'Off'}
              onPress={() => groups.toggleMute(group.id)}
            />
          </LiquidGlassView>
        )}

        <AppText variant="caption" tone="muted" style={styles.section}>
          MEMBERS · {group.members.length}
        </AppText>
        <LiquidGlassView glassType="regular" shape="card" style={styles.card}>
          {admin ? (
            <View>
              <ListRow
                icon="＋"
                title="Add members"
                onPress={() => navigation.navigate('NewGroup', { groupId: group.id })}
              />
              <Divider inset={62} />
            </View>
          ) : null}
          {group.members.map((member, index) => (
            <View key={member.id}>
              <Pressable
                accessibilityRole="button"
                disabled={!admin || member.id === 'me'}
                onPress={() => manageMember(member)}
                style={styles.memberRow}>
                <Avatar name={member.name} size={40} />
                <AppText variant="body" style={styles.memberName}>
                  {member.name}
                </AppText>
                {member.role === 'admin' ? (
                  <AppText variant="caption" tone="accent" style={styles.bold}>
                    Admin
                  </AppText>
                ) : null}
              </Pressable>
              {index < group.members.length - 1 ? <Divider inset={68} /> : null}
            </View>
          ))}
        </LiquidGlassView>

        {!group.left ? (
          <LiquidGlassView glassType="regular" shape="card" style={styles.card}>
            <ListRow
              icon="⏻"
              title="Leave group"
              danger
              chevron={false}
              onPress={confirmLeave}
            />
          </LiquidGlassView>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bold: { fontWeight: '700' },
  empty: { textAlign: 'center', marginTop: 80 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  side: { width: 48, alignItems: 'flex-start' },
  right: { alignItems: 'flex-end' },
  hero: { alignItems: 'center', paddingVertical: 24, paddingHorizontal: 16 },
  heroText: { alignItems: 'center', marginTop: 12 },
  desc: { marginTop: 8, textAlign: 'center' },
  editBox: { alignSelf: 'stretch', marginTop: 16 },
  field: { marginBottom: 12 },
  editActions: { flexDirection: 'row', justifyContent: 'flex-end' },
  pill: {
    borderWidth: 1,
    borderRadius: 9999,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  gap: { marginLeft: 8 },
  card: { marginTop: 16 },
  left: { textAlign: 'center', marginTop: 16 },
  section: { marginTop: 22, marginLeft: 4, letterSpacing: 0.6 },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  memberName: { flex: 1, marginLeft: 12 },
});
