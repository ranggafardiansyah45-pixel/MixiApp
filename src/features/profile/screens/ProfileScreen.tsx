import React from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth, useTheme } from '../../../providers';
import {
  AppText,
  Avatar,
  Divider,
  ListRow,
} from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import type { RootStackParamList } from '../../../app/navigation/types';

export function ProfileScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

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
        paddingTop: insets.top + 16,
        paddingHorizontal: 20,
        paddingBottom: 24,
      }}
      showsVerticalScrollIndicator={false}>
      <AppText variant="title" style={styles.title}>
        Profile
      </AppText>

      <LiquidGlassView glassType="frosted" shape="panel" style={styles.card}>
        <Avatar name="Mixi User" size={88} />
        <AppText variant="heading" style={styles.name}>
          Mixi User
        </AppText>
        <AppText variant="body" tone="accent">
          @mixiuser
        </AppText>
        <AppText variant="caption" tone="muted" style={styles.status}>
          Hey there! I am using MixiApp
        </AppText>
      </LiquidGlassView>

      <LiquidGlassView glassType="regular" shape="card" style={styles.panel}>
        <ListRow
          icon="✎"
          title="Edit Profile"
          onPress={() =>
            Alert.alert(
              'Edit Profile',
              'Profile editing is built in the Profile module.',
            )
          }
        />
        <Divider inset={62} />
        <ListRow
          icon="⚙"
          title="Settings"
          onPress={() => navigation.navigate('Settings')}
        />
      </LiquidGlassView>

      <LiquidGlassView glassType="regular" shape="card" style={styles.panel}>
        <ListRow
          icon="⏻"
          title="Log Out"
          danger
          chevron={false}
          onPress={confirmLogout}
        />
      </LiquidGlassView>

      <View style={styles.footer}>
        <AppText variant="caption" tone="muted">
          MixiApp · MX Glass Chat
        </AppText>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: 16 },
  card: { alignItems: 'center', paddingVertical: 24, marginBottom: 16 },
  name: { marginTop: 12 },
  status: { marginTop: 6 },
  panel: { marginBottom: 16 },
  footer: { alignItems: 'center', marginTop: 8 },
});
