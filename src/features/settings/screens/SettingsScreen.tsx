import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth, useTheme, useThemeMode } from '../../../providers';
import { AppText, Divider, ListRow } from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import type { ThemeMode } from '../../../design-system/themes';
import type { RootStackParamList } from '../../../app/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

const options: { mode: ThemeMode; label: string; swatch: string }[] = [
  { mode: 'system', label: 'System', swatch: '#8E8E93' },
  { mode: 'light', label: 'Light', swatch: '#F2F4F8' },
  { mode: 'dark', label: 'Dark', swatch: '#0B0E14' },
  { mode: 'pink', label: 'Pink', swatch: '#FF4D8D' },
];

export function SettingsScreen({ navigation }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { mode, setMode } = useThemeMode();
  const { signOut } = useAuth();

  const soon = (name: string) =>
    Alert.alert(name, 'This is built in its own module.');

  const confirmLogout = () => {
    Alert.alert('Log out', 'Do you want to log out of MixiApp?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: signOut },
    ]);
  };

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingHorizontal: 20,
        paddingBottom: insets.bottom + 24,
      }}
      showsVerticalScrollIndicator={false}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
          hitSlop={12}
          style={styles.back}>
          <AppText variant="title" tone="accent">
            ‹
          </AppText>
        </Pressable>
        <AppText variant="heading">Settings</AppText>
        <View style={styles.back} />
      </View>

      <AppText variant="caption" tone="muted" style={styles.section}>
        APPEARANCE
      </AppText>
      <LiquidGlassView glassType="regular" shape="card" style={styles.chips}>
        {options.map(option => {
          const active = mode === option.mode;
          return (
            <Pressable
              key={option.mode}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setMode(option.mode)}
              style={[
                styles.chip,
                {
                  borderColor: active
                    ? theme.colors.primary
                    : 'transparent',
                  backgroundColor: active
                    ? theme.colors.primary + '1F'
                    : 'transparent',
                },
              ]}>
              <View
                style={[
                  styles.swatch,
                  {
                    backgroundColor: option.swatch,
                    borderColor: theme.colors.border,
                  },
                ]}
              />
              <AppText
                variant="caption"
                tone={active ? 'accent' : 'secondary'}
                style={active ? styles.bold : undefined}>
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </LiquidGlassView>

      <AppText variant="caption" tone="muted" style={styles.section}>
        PREFERENCES
      </AppText>
      <LiquidGlassView glassType="regular" shape="card">
        <ListRow
          icon="🔔"
          title="Notifications"
          onPress={() => soon('Notifications')}
        />
        <Divider inset={62} />
        <ListRow
          icon="🔒"
          title="Privacy"
          onPress={() => soon('Privacy')}
        />
        <Divider inset={62} />
        <ListRow
          icon="🛡"
          title="Security & App Lock"
          onPress={() => soon('App Lock')}
        />
      </LiquidGlassView>

      <AppText variant="caption" tone="muted" style={styles.section}>
        ACCOUNT
      </AppText>
      <LiquidGlassView glassType="regular" shape="card">
        <ListRow
          icon="⏻"
          title="Log Out"
          danger
          chevron={false}
          onPress={confirmLogout}
        />
      </LiquidGlassView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  back: { width: 40, alignItems: 'flex-start' },
  section: { marginTop: 20, marginBottom: 8, marginLeft: 4 },
  chips: { flexDirection: 'row', padding: 6 },
  chip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    marginHorizontal: 2,
    borderRadius: 16,
    borderWidth: 1,
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 6,
  },
  bold: { fontWeight: '700' },
});
