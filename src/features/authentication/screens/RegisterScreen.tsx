import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import { AppText, Input } from '../../../design-system/components';
import { GlassButton } from '../../../design-system/glass/GlassButton';
import type { RootStackParamList } from '../../../app/navigation/types';
import { AuthHeader } from '../components/AuthHeader';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[a-z0-9_.]{3,20}$/;

export function RegisterScreen({ navigation }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = () => {
    const next: Record<string, string> = {};

    if (name.trim().length < 2) {
      next.name = 'Enter your name';
    }
    if (!USERNAME_PATTERN.test(username.trim().toLowerCase())) {
      next.username = '3-20 characters: letters, numbers, . or _';
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      next.email = 'Enter a valid email address';
    }
    if (password.length < 8) {
      next.password = 'Password must be at least 8 characters';
    }
    if (confirm !== password) {
      next.confirm = 'Passwords do not match';
    }

    setErrors(next);
    if (Object.keys(next).length > 0) {
      return;
    }

    navigation.navigate('VerifyOtp', {
      target: email.trim(),
      purpose: 'register',
    });
  };

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 },
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      <AuthHeader
        title="Create account"
        subtitle="Join MixiApp in a few steps"
        onBack={() => navigation.goBack()}
      />

      <Input
        label="Display name"
        value={name}
        onChangeText={setName}
        placeholder="Your name"
        error={errors.name}
        containerStyle={styles.field}
      />
      <Input
        label="Username"
        value={username}
        onChangeText={setUsername}
        placeholder="username"
        autoCapitalize="none"
        autoCorrect={false}
        error={errors.username}
        containerStyle={styles.field}
      />
      <Input
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="name@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        error={errors.email}
        containerStyle={styles.field}
      />
      <Input
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="At least 8 characters"
        secureTextEntry
        autoCapitalize="none"
        error={errors.password}
        containerStyle={styles.field}
      />
      <Input
        label="Confirm password"
        value={confirm}
        onChangeText={setConfirm}
        placeholder="Repeat password"
        secureTextEntry
        autoCapitalize="none"
        error={errors.confirm}
        containerStyle={styles.field}
      />

      <GlassButton
        title="Create Account"
        onPress={submit}
        style={styles.primary}
      />

      <View style={styles.footer}>
        <AppText variant="body" tone="secondary">
          Already have an account?{' '}
        </AppText>
        <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
          <AppText variant="body" tone="accent" style={styles.bold}>
            Log In
          </AppText>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: 24 },
  field: { marginBottom: 14 },
  primary: { marginTop: 12 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  bold: { fontWeight: '700' },
});
