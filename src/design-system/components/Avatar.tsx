import React from 'react';
import {
  Image,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { avatarColors } from '../tokens';

function colorFor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return avatarColors[hash % avatarColors.length];
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

type AvatarProps = {
  name: string;
  uri?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

export function Avatar({ name, uri, size = 44, style }: AvatarProps) {
  const box = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  if (uri) {
    return (
      <Image source={{ uri }} style={[box, style as object]} resizeMode="cover" />
    );
  }

  return (
    <View style={[styles.base, box, { backgroundColor: colorFor(name) }, style]}>
      <Text style={[styles.initials, { fontSize: size * 0.38 }]}>
        {initialsOf(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  initials: { color: '#FFFFFF', fontWeight: '700' },
});
