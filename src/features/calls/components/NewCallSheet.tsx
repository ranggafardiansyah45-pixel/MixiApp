import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import { AppText, Avatar, Divider } from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import { useReduceMotion } from '../../../shared/hooks/useReduceMotion';
import { useFriendship } from '../../friendships';
import { useGroups } from '../../groups';
import type { CallKind } from '../types';

type Props = {
  onClose: () => void;
  onStart: (name: string, kind: CallKind, participants?: string[]) => void;
};

type RowProps = {
  name: string;
  subtitle: string;
  onVoice: () => void;
  onVideo: () => void;
};

function PersonRow({ name, subtitle, onVoice, onVideo }: RowProps) {
  return (
    <View>
      <View style={styles.row}>
        <Avatar name={name} size={44} />
        <View style={styles.text}>
          <AppText variant="body" numberOfLines={1}>
            {name}
          </AppText>
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {subtitle}
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={'Voice call ' + name}
          onPress={onVoice}
          hitSlop={8}
          style={styles.icon}>
          <AppText variant="heading">📞</AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={'Video call ' + name}
          onPress={onVideo}
          hitSlop={8}
          style={styles.icon}>
          <AppText variant="heading">🎥</AppText>
        </Pressable>
      </View>
      <Divider inset={72} />
    </View>
  );
}

export function NewCallSheet({ onClose, onStart }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const friendship = useFriendship();
  const groups = useGroups();

  const friends = friendship.friends.filter(f => !friendship.isBlocked(f.id));
  const activeGroups = groups.groups.filter(g => !g.left);

  const dim =
    theme.mode === 'dark' ? 'rgba(0,0,0,0.55)' : 'rgba(30,20,40,0.38)';

  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      animationType={reduceMotion ? 'none' : 'slide'}
      onRequestClose={onClose}>
      <Pressable
        accessibilityLabel="Close"
        style={[StyleSheet.absoluteFill, { backgroundColor: dim }]}
        onPress={onClose}
      />
      <View pointerEvents="box-none" style={styles.wrap}>
        <LiquidGlassView
          glassType="frosted"
          shape="panel"
          style={[
            styles.sheet,
            { marginBottom: insets.bottom + 12, maxHeight: '70%' },
          ]}>
          <View style={styles.header}>
            <AppText variant="heading" style={styles.flex}>
              New call
            </AppText>
            <Pressable accessibilityRole="button" onPress={onClose} hitSlop={12}>
              <AppText variant="heading" tone="muted">
                ✕
              </AppText>
            </Pressable>
          </View>
          <Divider />
          <ScrollView showsVerticalScrollIndicator={false}>
            <AppText variant="caption" tone="muted" style={styles.section}>
              FRIENDS
            </AppText>
            {friends.length === 0 ? (
              <AppText variant="body" tone="muted" style={styles.empty}>
                No friends yet
              </AppText>
            ) : (
              friends.map(person => (
                <PersonRow
                  key={person.id}
                  name={person.name}
                  subtitle={'@' + person.username}
                  onVoice={() => onStart(person.name, 'voice')}
                  onVideo={() => onStart(person.name, 'video')}
                />
              ))
            )}
            {activeGroups.length > 0 ? (
              <View>
                <AppText variant="caption" tone="muted" style={styles.section}>
                  GROUP CALL
                </AppText>
                {activeGroups.map(group => {
                  const others = group.members
                    .filter(m => m.id !== 'me')
                    .map(m => m.name);
                  return (
                    <PersonRow
                      key={group.id}
                      name={group.name}
                      subtitle={group.members.length + ' members'}
                      onVoice={() => onStart(group.name, 'voice', others)}
                      onVideo={() => onStart(group.name, 'video', others)}
                    />
                  );
                })}
              </View>
            ) : null}
          </ScrollView>
        </LiquidGlassView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
  },
  sheet: { marginHorizontal: 12 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  section: { marginHorizontal: 16, marginTop: 12, marginBottom: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  text: { flex: 1, marginLeft: 12 },
  icon: { paddingHorizontal: 10 },
  empty: { textAlign: 'center', padding: 20 },
});
