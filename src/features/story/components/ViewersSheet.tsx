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
import { AppText, Avatar, Divider } from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';

type Props = {
  viewers: string[];
  onClose: () => void;
};

export function ViewersSheet({ viewers, onClose }: Props) {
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
            <AppText variant="heading">Viewed by {viewers.length}</AppText>
          </View>
          <Divider />
          {viewers.length === 0 ? (
            <AppText variant="body" tone="muted" style={styles.empty}>
              No views yet
            </AppText>
          ) : (
            viewers.map(name => (
              <View key={name}>
                <View style={styles.row}>
                  <Avatar name={name} size={40} />
                  <AppText variant="body" style={styles.name}>
                    {name}
                  </AppText>
                </View>
                <Divider inset={68} />
              </View>
            ))
          )}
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  name: { marginLeft: 14 },
  empty: { textAlign: 'center', paddingVertical: 24 },
});
