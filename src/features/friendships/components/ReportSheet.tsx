import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import { AppText, Divider, ListRow } from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import type { Person, ReportReason } from '../types';

const REASONS: ReportReason[] = ['Spam', 'Scam', 'Harassment', 'Abuse'];

type Props = {
  person: Person;
  onClose: () => void;
  onReport: (reason: ReportReason) => void;
};

export function ReportSheet({ person, onClose, onReport }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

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
            <AppText variant="heading">Report {person.name}</AppText>
            <AppText variant="caption" tone="muted">
              Choose a reason
            </AppText>
          </View>
          <Divider />
          {REASONS.map((reason, index) => (
            <View key={reason}>
              <ListRow
                title={reason}
                chevron={false}
                onPress={() => onReport(reason)}
              />
              {index < REASONS.length - 1 ? <Divider /> : null}
            </View>
          ))}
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
  header: { paddingHorizontal: 16, paddingVertical: 14 },
});
