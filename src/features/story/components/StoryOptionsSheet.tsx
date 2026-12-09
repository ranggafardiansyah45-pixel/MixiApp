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

type Props = {
  name: string;
  muted: boolean;
  onClose: () => void;
  onMute: () => void;
  onReport: () => void;
  onBlock: () => void;
};

export function StoryOptionsSheet({
  name,
  muted,
  onClose,
  onMute,
  onReport,
  onBlock,
}: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  const dim =
    theme.mode === 'dark' ? 'rgba(0,0,0,0.55)' : 'rgba(30,20,40,0.38)';

  const run = (action: () => void) => () => {
    onClose();
    action();
  };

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
            <AppText variant="heading" numberOfLines={1}>
              {name}
            </AppText>
          </View>
          <Divider />
          <ListRow
            icon="🔕"
            title={muted ? 'Unmute stories' : 'Mute stories'}
            chevron={false}
            onPress={run(onMute)}
          />
          <Divider inset={62} />
          <ListRow
            icon="⚑"
            title="Report"
            chevron={false}
            onPress={run(onReport)}
          />
          <Divider inset={62} />
          <ListRow
            icon="⛔"
            title="Block"
            danger
            chevron={false}
            onPress={run(onBlock)}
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
  header: { paddingHorizontal: 16, paddingVertical: 14 },
});
