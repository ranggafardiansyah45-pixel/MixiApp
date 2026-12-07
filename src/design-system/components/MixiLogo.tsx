import React from 'react';
import { View } from 'react-native';

type MixiLogoProps = {
  size?: number;
};

export function MixiLogo({ size = 96 }: MixiLogoProps) {
  const bubbleW = size * 0.5;
  const bubbleH = size * 0.4;

  return (
    <View
      accessibilityLabel="MixiApp logo"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        backgroundColor: '#2A323E',
        borderWidth: Math.max(1, size * 0.018),
        borderColor: 'rgba(214, 224, 236, 0.55)',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '48%',
          backgroundColor: 'rgba(255, 255, 255, 0.10)',
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: size * 0.3,
          top: size * 0.6,
          width: size * 0.12,
          height: size * 0.12,
          backgroundColor: '#A9C9EE',
          transform: [{ rotate: '45deg' }],
        }}
      />
      <View
        style={{
          width: bubbleW,
          height: bubbleH,
          borderRadius: bubbleH * 0.5,
          backgroundColor: '#A9C9EE',
          overflow: 'hidden',
          marginTop: -size * 0.04,
        }}>
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '52%',
            backgroundColor: 'rgba(255, 255, 255, 0.38)',
          }}
        />
      </View>
    </View>
  );
}
