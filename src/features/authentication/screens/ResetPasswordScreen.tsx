import React, { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import { AppText, Input } from '../../../design-system/components';
import { GlassButton } from '../../../design-system/glass/GlassButton';
import type { RootStackParamList } from '../../../app/navigation/types';
import { AuthHeader } from '../components/AuthHeader';

type Props = NativeStackScreenProps<RootStackParamList, 'ResetPassword'>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ResetPasswordScreen({ navigation }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const submit = () => {
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Enter a valid email address');
      return;
    }
    setError('');
    setSent(true);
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
        title="Reset password"
        subtitle="We will email you a link to set a new password"
        onBack={() => navigation.goBack()}
      />

      {sent ? (
        <>
          <AppText variant="body" tone="secondary">
            If an account exists for {email.trim()}, a reset link has been
            sent. Check your inbox.
          </AppText>
          <GlassButton
            title="Back to Log In"
            onPress={() => navigation.goBack()}
            style={styles.primary}
          />
        </>
      ) : (
        <>
          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="name@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            error={error}
          />
          <GlassButton
            title="Send reset link"
            onPress={submit}
            style={styles.primary}
          />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: 24 },
  primary: { marginTop: 20 },
});
