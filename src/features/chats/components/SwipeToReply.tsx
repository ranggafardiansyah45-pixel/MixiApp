import React, { useEffect, useRef } from 'react';
import {
  AccessibilityInfo,
  Animated,
  PanResponder,
  StyleSheet,
  View,
} from 'react-native';
import { AppText } from '../../../design-system/components';

const TRIGGER = 56;
const MAX = 80;

type Props = {
  enabled: boolean;
  onReply: () => void;
  children: React.ReactNode;
};

export function SwipeToReply({ enabled, onReply, children }: Props) {
  const translateX = useRef(new Animated.Value(0)).current;
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  const onReplyRef = useRef(onReply);
  onReplyRef.current = onReply;
  const reduceMotion = useRef(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(value => {
      reduceMotion.current = value;
    });
  }, []);

  const reset = () => {
    Animated.timing(translateX, {
      toValue: 0,
      duration: reduceMotion.current ? 0 : 160,
      useNativeDriver: true,
    }).start();
  };

  const responder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) =>
        enabledRef.current && g.dx > 12 && g.dx > Math.abs(g.dy) * 1.8,
      onPanResponderMove: (_e, g) => {
        translateX.setValue(Math.max(0, Math.min(MAX, g.dx)));
      },
      onPanResponderRelease: (_e, g) => {
        if (g.dx >= TRIGGER) {
          onReplyRef.current();
        }
        reset();
      },
      onPanResponderTerminate: reset,
    }),
  ).current;

  const iconOpacity = translateX.interpolate({
    inputRange: [0, TRIGGER],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  return (
    <View>
      <Animated.View
        pointerEvents="none"
        style={[styles.icon, { opacity: iconOpacity }]}>
        <AppText variant="heading" tone="accent">
          ↩
        </AppText>
      </Animated.View>
      <Animated.View
        {...responder.panHandlers}
        style={{ transform: [{ translateX }] }}>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  icon: {
    position: 'absolute',
    left: 16,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
});
