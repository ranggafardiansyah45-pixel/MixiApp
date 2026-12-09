import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import { AppText } from '../../../design-system/components';
import type { RootStackParamList } from '../../../app/navigation/types';
import { useCalls } from '../application/callStore';

function formatDuration(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

export function CallBanner() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const calls = useCalls();
  const s = calls.session;
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!s || !s.minimized || s.phase === 'ended') {
    return null;
  }

  const elapsed = s.startedAt
    ? Math.max(0, Math.floor((now - s.startedAt) / 1000))
    : 0;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        calls.setMinimized(false);
        navigation.navigate('ActiveCall');
      }}
      style={[
        styles.bar,
        {
          backgroundColor: theme.colors.primary,
          paddingTop: insets.top + 6,
        },
      ]}>
      <AppText variant="caption" tone="onPrimary" style={styles.text}>
        📞 {s.name} · {s.startedAt ? formatDuration(elapsed) : 'Connecting…'} ·
        Tap to return
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { paddingBottom: 8, paddingHorizontal: 16 },
  text: { textAlign: 'center', fontWeight: '700' },
});
