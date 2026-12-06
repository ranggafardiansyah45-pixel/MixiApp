import React, { useEffect, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../app/navigation/types';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth, useTheme } from '../../../providers';
import { AppText, Input } from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import { GlassButton } from '../../../design-system/glass/GlassButton';

type Method = 'email' | 'phone';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [method, setMethod] = useState<Method>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    };
  }, []);


  const submit = () => {
    const next: Record<string, string> = {};

    if (method === 'email') {
      if (!EMAIL_PATTERN.test(email.trim())) {
        next.email = 'Enter a valid email address';
      }
      if (password.length < 6) {
        next.password = 'Password must be at least 6 characters';
      }
    } else if (phone.replace(/\D/g, '').length < 9) {
      next.phone = 'Enter a valid phone number';
    }

    setErrors(next);
    if (Object.keys(next).length > 0) {
      return;
    }

    if (method === 'phone') {
      navigation.navigate('VerifyOtp', { target: phone.trim(), purpose: 'login' });
      return;
    }

    setLoading(true);
    timer.current = setTimeout(() => signIn(), 700);
  };

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + 32,
          paddingBottom: insets.bottom + 24,
        },
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      <LiquidGlassView glassType="frosted" shape="panel" style={styles.logo}>
        <AppText variant="heading" tone="accent">
          MX
        </AppText>
      </LiquidGlassView>

      <AppText variant="title">Welcome back</AppText>
      <AppText variant="body" tone="secondary" style={styles.subtitle}>
        Log in to continue to MixiApp
      </AppText>

      <LiquidGlassView glassType="regular" shape="pill" style={styles.segment}>
        {(['email', 'phone'] as Method[]).map(item => {
          const active = method === item;
          return (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => {
                setMethod(item);
                setErrors({});
              }}
              style={[
                styles.segmentItem,
                {
                  backgroundColor: active
                    ? theme.colors.primary + '26'
                    : 'transparent',
                },
              ]}>
              <AppText
                variant="body"
                tone={active ? 'accent' : 'secondary'}
                style={active ? styles.bold : undefined}>
                {item === 'email' ? 'Email' : 'Phone'}
              </AppText>
            </Pressable>
          );
        })}
      </LiquidGlassView>

      {method === 'email' ? (
        <View>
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
            placeholder="Your password"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            error={errors.password}
            containerStyle={styles.field}
          />
          <View style={styles.linkRow}>
            <Pressable onPress={() => setShowPassword(v => !v)} hitSlop={8}>
              <AppText variant="caption" tone="secondary">
                {showPassword ? 'Hide password' : 'Show password'}
              </AppText>
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate('ResetPassword')}
              hitSlop={8}>
              <AppText variant="caption" tone="accent" style={styles.bold}>
                Forgot password?
              </AppText>
            </Pressable>
          </View>
        </View>
      ) : (
        <Input
          label="Phone number"
          value={phone}
          onChangeText={setPhone}
          placeholder="+62 812 3456 7890"
          keyboardType="phone-pad"
          error={errors.phone}
          containerStyle={styles.field}
        />
      )}

      <GlassButton
        title={method === 'email' ? 'Log In' : 'Send OTP'}
        onPress={submit}
        loading={loading}
        style={styles.primary}
      />

      <View style={styles.dividerRow}>
        <View style={[styles.line, { backgroundColor: theme.colors.divider }]} />
        <AppText variant="caption" tone="muted" style={styles.or}>
          or
        </AppText>
        <View style={[styles.line, { backgroundColor: theme.colors.divider }]} />
      </View>

      <GlassButton
        title="Continue with Google"
        variant="secondary"
        onPress={() =>
          Alert.alert(
            'Google Sign-In',
            'It will be connected together with the backend.',
          )
        }
      />

      <View style={styles.footer}>
        <AppText variant="body" tone="secondary">
          Don't have an account?{' '}
        </AppText>
        <Pressable onPress={() => navigation.navigate('Register')} hitSlop={8}>
          <AppText variant="body" tone="accent" style={styles.bold}>
            Sign Up
          </AppText>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: 24 },
  logo: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  subtitle: { marginTop: 4, marginBottom: 24 },
  segment: { flexDirection: 'row', padding: 4, marginBottom: 20 },
  segmentItem: {
    flex: 1,
    height: 40,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  field: { marginBottom: 14 },
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  primary: { marginTop: 12 },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 18,
  },
  line: { flex: 1, height: StyleSheet.hairlineWidth },
  or: { marginHorizontal: 12 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 28,
  },
  bold: { fontWeight: '700' },
});
