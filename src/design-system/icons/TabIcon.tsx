import React from 'react';
import { View } from 'react-native';

export type TabIconName = 'Chats' | 'Story' | 'Call' | 'Profile';

type TabIconProps = {
  name: TabIconName;
  color: string;
  size?: number;
};

const LINE = 2;

export function TabIcon({ name, color, size = 24 }: TabIconProps) {
  if (name === 'Chats') {
    return (
      <View style={{ width: size, height: size, justifyContent: 'center' }}>
        <View
          style={{
            width: size,
            height: size * 0.78,
            borderWidth: LINE,
            borderColor: color,
            borderRadius: size * 0.3,
          }}
        />
        <View
          style={{
            position: 'absolute',
            left: size * 0.14,
            bottom: size * 0.02,
            width: size * 0.2,
            height: size * 0.2,
            backgroundColor: color,
            transform: [{ rotate: '45deg' }],
          }}
        />
      </View>
    );
  }

  if (name === 'Story') {
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: LINE,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <View
          style={{
            width: size * 0.3,
            height: size * 0.3,
            borderRadius: size * 0.15,
            backgroundColor: color,
          }}
        />
      </View>
    );
  }

  if (name === 'Call') {
    return (
      <View
        style={{
          width: size,
          height: size,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <View
          style={{
            width: size * 0.34,
            height: size * 0.92,
            borderRadius: size * 0.17,
            backgroundColor: color,
            transform: [{ rotate: '-40deg' }],
          }}
        />
      </View>
    );
  }

  return (
    <View style={{ width: size, height: size, alignItems: 'center' }}>
      <View
        style={{
          width: size * 0.4,
          height: size * 0.4,
          borderRadius: size * 0.2,
          borderWidth: LINE,
          borderColor: color,
        }}
      />
      <View
        style={{
          marginTop: size * 0.06,
          width: size * 0.86,
          height: size * 0.42,
          borderWidth: LINE,
          borderBottomWidth: 0,
          borderColor: color,
          borderTopLeftRadius: size * 0.43,
          borderTopRightRadius: size * 0.43,
        }}
      />
    </View>
  );
}
