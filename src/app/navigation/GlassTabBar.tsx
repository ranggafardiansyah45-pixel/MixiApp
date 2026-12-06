import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../providers';
import { LiquidGlassView } from '../../design-system/glass/GlassBase';
import { Badge } from '../../design-system/components';
import { TabIcon, TabIconName } from '../../design-system/icons';

export function GlassTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: theme.colors.background,
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}>
      <LiquidGlassView glassType="frosted" shape="pill" style={styles.bar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const { options } = descriptors[route.key];
          const badge = options.tabBarBadge;
          const color = focused
            ? theme.colors.primary
            : theme.colors.text.muted;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name as never);
            }
          };

          const onLongPress = () => {
            navigation.emit({ type: 'tabLongPress', target: route.key });
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={{ selected: focused }}
              onPress={onPress}
              onLongPress={onLongPress}
              style={[
                styles.item,
                {
                  borderRadius: theme.radius.full,
                  backgroundColor: focused
                    ? theme.colors.primary + '26'
                    : 'transparent',
                },
              ]}>
              <View>
                <TabIcon name={route.name as TabIconName} color={color} />
                {badge !== undefined ? (
                  <Badge
                    count={typeof badge === 'number' ? badge : undefined}
                    label={typeof badge === 'string' ? badge : undefined}
                    tone="danger"
                    style={styles.badge}
                  />
                ) : null}
              </View>
              <Text
                style={[
                  styles.label,
                  { color, fontWeight: focused ? '700' : '500' },
                ]}>
                {route.name}
              </Text>
            </Pressable>
          );
        })}
      </LiquidGlassView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 68,
    padding: 6,
  },
  item: {
    flex: 1,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 11,
    marginTop: 3,
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -14,
  },
});
