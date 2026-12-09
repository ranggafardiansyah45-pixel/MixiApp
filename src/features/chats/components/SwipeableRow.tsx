import React, { useEffect, useRef } from 'react';
import {
  AccessibilityInfo,
  Animated,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTheme } from '../../../providers';

export type SwipeAction = {
  key: string;
  label: string;
  color: string;
  onPress: () => void;
};

const ACTION_WIDTH = 76;

type Props = {
  actions: SwipeAction[];
  children: React.ReactNode;
};

export function SwipeableRow({ actions, children }: Props) {
  const theme = useTheme();
  const max = actions.length * ACTION_WIDTH;
  const maxRef = useRef(max);
  maxRef.current = max;
  const translateX = useRef(new Animated.Value(0)).current;
  const offset = useRef(0);
  const reduceMotion = useRef(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(value => {
      reduceMotion.current = value;
    });
  }, []);

  const snapTo = (to: number) => {
    offset.current = to;
    Animated.timing(translateX, {
      toValue: to,
      duration: reduceMotion.current ? 0 : 180,
      useNativeDriver: true,
    }).start();
  };

  const responder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) =>
        Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderMove: (_e, g) => {
        const x = Math.max(-maxRef.current, Math.min(0, offset.current + g.dx));
        translateX.setValue(x);
      },
      onPanResponderRelease: (_e, g) => {
        const x = Math.max(-maxRef.current, Math.min(0, offset.current + g.dx));
        const open = x < -maxRef.current / 2 || g.vx < -0.6;
        snapTo(open ? -maxRef.current : 0);
      },
      onPanResponderTerminate: () => snapTo(offset.current),
    }),
  ).current;

  const handle = (action: SwipeAction) => () => {
    snapTo(0);
    action.onPress();
  };

  return (
    <View style={styles.container}>
      <View style={styles.actions}>
        {actions.map(action => (
          <Pressable
            key={action.key}
            accessibilityRole="button"
            onPress={handle(action)}
            style={[styles.action, { backgroundColor: action.color }]}>
            <Text style={styles.label}>{action.label}</Text>
          </Pressable>
        ))}
      </View>
      <Animated.View
        {...responder.panHandlers}
        style={{
          backgroundColor: theme.colors.background,
          transform: [{ translateX }],
        }}>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { overflow: 'hidden' },
  actions: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
  },
  action: {
    width: ACTION_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
});
