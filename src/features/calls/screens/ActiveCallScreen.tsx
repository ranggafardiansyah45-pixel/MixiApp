import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import { AppText, Avatar } from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import { useReduceMotion } from '../../../shared/hooks/useReduceMotion';
import type { RootStackParamList } from '../../../app/navigation/types';
import { useCalls } from '../application/callStore';

type Props = NativeStackScreenProps<RootStackParamList, 'ActiveCall'>;

const WHITE = '#FFFFFF';
const GREEN = '#34C759';
const RED = '#FF453A';

function formatDuration(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

type PulseProps = {
  name: string;
  size: number;
  pulsing: boolean;
};

function PulseAvatar({ name, size, pulsing }: PulseProps) {
  const theme = useTheme();
  const reduce = useReduceMotion();
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!pulsing || reduce) {
      scale.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.14,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulsing, reduce, scale]);

  return (
    <View style={{ width: size * 1.3, height: size * 1.3, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={{
          position: 'absolute',
          width: size * 1.2,
          height: size * 1.2,
          borderRadius: size * 0.6,
          backgroundColor: theme.colors.primary + '26',
          transform: [{ scale }],
        }}
      />
      <Avatar name={name} size={size} />
    </View>
  );
}

function AudioBars({ active }: { active: boolean }) {
  const theme = useTheme();
  const reduce = useReduceMotion();
  const bars = useRef(
    [0, 1, 2, 3, 4].map(() => new Animated.Value(0.4)),
  ).current;

  useEffect(() => {
    if (!active || reduce) {
      bars.forEach(bar => bar.setValue(0.5));
      return;
    }
    const loops = bars.map((bar, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(bar, {
            toValue: 1,
            duration: 360 + i * 90,
            useNativeDriver: true,
          }),
          Animated.timing(bar, {
            toValue: 0.3,
            duration: 360 + i * 90,
            useNativeDriver: true,
          }),
        ]),
      ),
    );
    loops.forEach(loop => loop.start());
    return () => loops.forEach(loop => loop.stop());
  }, [active, reduce, bars]);

  return (
    <View style={styles.bars}>
      {bars.map((bar, i) => (
        <Animated.View
          key={i}
          style={[
            styles.bar,
            {
              backgroundColor: theme.colors.primary,
              transform: [{ scaleY: bar }],
            },
          ]}
        />
      ))}
    </View>
  );
}

type RoundProps = {
  icon: string;
  label: string;
  onPress: () => void;
  active?: boolean;
  color?: string;
  rotate?: boolean;
};

function RoundButton({ icon, label, onPress, active, color, rotate }: RoundProps) {
  const theme = useTheme();
  const solid = color !== undefined;
  const content = (
    <AppText
      variant="heading"
      style={[
        { color: solid ? WHITE : active ? theme.colors.primary : theme.colors.text.primary },
        rotate ? { transform: [{ rotate: '135deg' }] } : null,
      ]}>
      {icon}
    </AppText>
  );
  return (
    <View style={styles.roundWrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}>
        {solid ? (
          <View style={[styles.round, { backgroundColor: color }]}>{content}</View>
        ) : (
          <LiquidGlassView
            glassType={active ? 'frosted' : 'regular'}
            shape="circle"
            style={styles.round}>
            {content}
          </LiquidGlassView>
        )}
      </Pressable>
      <AppText variant="caption" tone="secondary" style={styles.roundLabel}>
        {label}
      </AppText>
    </View>
  );
}

export function ActiveCallScreen({ navigation }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const calls = useCalls();
  const s = calls.session;
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!s) {
      navigation.goBack();
    }
  }, [s, navigation]);

  if (!s) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.colors.background }]} />
    );
  }

  const group = s.participants.length > 1;
  const video = s.kind === 'video';
  const elapsed = s.startedAt
    ? Math.max(0, Math.floor((now - s.startedAt) / 1000))
    : 0;
  const ringing =
    s.phase === 'incoming' || s.phase === 'outgoing' || s.phase === 'connecting';

  const status =
    s.phase === 'incoming'
      ? 'Incoming ' + (video ? 'video' : 'voice') + ' call'
      : s.phase === 'outgoing'
      ? 'Calling…'
      : s.phase === 'connecting'
      ? 'Connecting…'
      : s.phase === 'reconnecting'
      ? 'Reconnecting…'
      : s.phase === 'ended'
      ? 'Call ended'
      : formatDuration(elapsed);

  const minimize = () => {
    calls.setMinimized(true);
    navigation.goBack();
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        {s.phase !== 'incoming' && s.phase !== 'ended' ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Minimize"
            onPress={minimize}
            hitSlop={12}>
            <AppText variant="title" tone="accent">
              ⌄
            </AppText>
          </Pressable>
        ) : (
          <View />
        )}
        <AppText variant="caption" tone="muted">
          {group ? 'Group ' : ''}
          {video ? 'Video call' : 'Voice call'}
        </AppText>
        <View style={styles.topSpacer} />
      </View>

      <View style={styles.center}>
        {group ? (
          <View style={styles.grid}>
            {s.participants.map(person => (
              <View key={person} style={styles.gridItem}>
                <Avatar name={person} size={64} />
                <AppText variant="caption" tone="secondary" numberOfLines={1}>
                  {person}
                </AppText>
              </View>
            ))}
          </View>
        ) : (
          <PulseAvatar name={s.name} size={video ? 96 : 120} pulsing={ringing} />
        )}
        <AppText variant="title" style={styles.name} numberOfLines={1}>
          {s.name}
        </AppText>
        <AppText
          variant="body"
          tone={s.phase === 'reconnecting' ? 'accent' : 'secondary'}>
          {status}
        </AppText>
        {!video && s.phase === 'active' ? (
          <AudioBars active={!s.muted} />
        ) : null}
      </View>

      {video && s.phase !== 'incoming' && s.phase !== 'ended' ? (
        <LiquidGlassView
          glassType="frosted"
          shape="card"
          style={[styles.selfView, { top: insets.top + 56 }]}>
          <AppText variant="caption" tone="secondary">
            {s.cameraOn ? 'You' : 'Camera off'}
          </AppText>
          <AppText variant="caption" tone="muted">
            {s.frontCamera ? 'Front' : 'Back'}
          </AppText>
        </LiquidGlassView>
      ) : null}

      <View style={[styles.controls, { paddingBottom: insets.bottom + 28 }]}>
        {s.phase === 'incoming' ? (
          <View style={styles.row}>
            <RoundButton
              icon="📞"
              label="Decline"
              color={RED}
              rotate
              onPress={calls.declineCall}
            />
            <RoundButton
              icon="📞"
              label="Accept"
              color={GREEN}
              onPress={calls.acceptCall}
            />
          </View>
        ) : s.phase === 'ended' ? null : (
          <View style={styles.row}>
            <RoundButton
              icon={s.muted ? '🔇' : '🎙'}
              label={s.muted ? 'Unmute' : 'Mute'}
              active={s.muted}
              onPress={() => calls.toggle('muted')}
            />
            {video ? (
              <RoundButton
                icon={s.cameraOn ? '🎥' : '🚫'}
                label={s.cameraOn ? 'Camera' : 'Camera off'}
                active={!s.cameraOn}
                onPress={() => calls.toggle('cameraOn')}
              />
            ) : (
              <RoundButton
                icon={s.speaker ? '🔊' : '🔈'}
                label="Speaker"
                active={s.speaker}
                onPress={() => calls.toggle('speaker')}
              />
            )}
            {video ? (
              <RoundButton
                icon="🔄"
                label="Flip"
                onPress={() => calls.toggle('frontCamera')}
              />
            ) : null}
            <RoundButton
              icon="📞"
              label="End"
              color={RED}
              rotate
              onPress={calls.endCall}
            />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  topSpacer: { width: 20 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  name: { marginTop: 18, marginBottom: 6 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxWidth: 300,
  },
  gridItem: { width: 96, alignItems: 'center', marginVertical: 10 },
  bars: { flexDirection: 'row', alignItems: 'center', height: 40, marginTop: 24 },
  bar: { width: 6, height: 36, borderRadius: 3, marginHorizontal: 3 },
  selfView: {
    position: 'absolute',
    right: 16,
    width: 96,
    height: 128,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: { paddingHorizontal: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-evenly' },
  roundWrap: { alignItems: 'center' },
  round: {
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundLabel: { marginTop: 8 },
});
