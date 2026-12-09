import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import {
  AppText,
  Avatar,
  Divider,
  ListRow,
} from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import { useReduceMotion } from '../../../shared/hooks/useReduceMotion';
import type { CallKind, CallRecord } from '../types';

function formatDuration(total: number) {
  if (total <= 0) {
    return '—';
  }
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m + 'm ' + String(s).padStart(2, '0') + 's';
}

const RESULT_LABEL = {
  completed: 'Completed',
  missed: 'Missed',
  declined: 'Declined',
  cancelled: 'Cancelled',
};

type Props = {
  record: CallRecord;
  onClose: () => void;
  onCall: (kind: CallKind) => void;
};

export function CallDetailsSheet({ record, onClose, onCall }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();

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
          style={[styles.sheet, { marginBottom: insets.bottom + 12 }]}>
          <View style={styles.header}>
            <Avatar name={record.name} size={56} />
            <AppText variant="heading" style={styles.name}>
              {record.name}
            </AppText>
          </View>
          <Divider />
          <View style={styles.info}>
            <AppText variant="caption" tone="muted">
              {record.direction === 'incoming' ? 'Incoming' : 'Outgoing'} ·{' '}
              {record.kind === 'video' ? 'Video' : 'Voice'} ·{' '}
              {RESULT_LABEL[record.result]}
            </AppText>
            <AppText variant="caption" tone="muted">
              {record.time} · Duration {formatDuration(record.duration)}
            </AppText>
            {record.participants ? (
              <AppText variant="caption" tone="muted">
                With {record.participants.join(', ')}
              </AppText>
            ) : null}
          </View>
          <Divider />
          <ListRow
            icon="📞"
            title="Voice call"
            chevron={false}
            onPress={() => onCall('voice')}
          />
          <Divider inset={62} />
          <ListRow
            icon="🎥"
            title="Video call"
            chevron={false}
            onPress={() => onCall('video')}
          />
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
  header: { alignItems: 'center', paddingVertical: 18 },
  name: { marginTop: 10 },
  info: { alignItems: 'center', paddingVertical: 12 },
});
