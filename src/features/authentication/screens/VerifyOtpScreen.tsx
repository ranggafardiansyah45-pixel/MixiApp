import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth, useTheme } from '../../../providers';
import { AppText } from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import { GlassButton } from '../../../design-system/glass/GlassButton';
import type { RootStackParamList } from '../../../app/navigation/types';
import { AuthHeader } from '../components/AuthHeader';

type Props = NativeStackScreenProps<RootStackParamList, 'VerifyOtp'>;

const LENGTH = 6;
const RESEND_SECONDS = 30;

export function VerifyOtpScreen({ navigation, route }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();
  const { target, purpose } = route.params;

  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);

  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (seconds <= 0) {
      return;
    }
    const id = setTimeout(() => setSeconds(s => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds]);

  useEffect(() => {
    return () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    };
  }, []);

  const verify = () => {
    if (code.length < LENGTH) {
      setError('Enter the 6-digit code');
      return;
    }
    setError('');
    setLoading(true);
    timer.current = setTimeout(() => signIn(), 700);
  };

  const resend = () => {
    setCode('');
    setError('');
    setSeconds(RESEND_SECONDS);
    inputRef.current?.focus();
  };

  const boxes = Array.from({ length: LENGTH }, (_, i) => code[i] ?? '');
  const activeIndex = Math.min(code.length, LENGTH - 1);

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
        title="Verify code"
        subtitle={
          (purpose === 'register' ? 'We sent a code to ' : 'Code sent to ') +
          target
        }
        onBack={() => navigation.goBack()}
      />

      <Pressable
        accessibilityLabel="Enter code"
        onPress={() => inputRef.current?.focus()}
        style={styles.boxes}>
        {boxes.map((digit, index) => (
          <LiquidGlassView
            key={index}
            glassType="regular"
            shape="card"
            style={[
              styles.box,
              index === activeIndex && !loading
                ? { borderColor: theme.colors.primary }
                : null,
            ]}>
            <AppText variant="title">{digit}</AppText>
          </LiquidGlassView>
        ))}
        <TextInput
          ref={inputRef}
          value={code}
          onChangeText={text => {
            setCode(text.replace(/\D/g, '').slice(0, LENGTH));
            setError('');
          }}
          keyboardType="number-pad"
          maxLength={LENGTH}
          autoFocus
          caretHidden
          style={styles.hiddenInput}
        />
      </Pressable>

      {error ? (
        <AppText
          variant="caption"
          style={[styles.error, { color: theme.colors.status.danger }]}>
          {error}
        </AppText>
      ) : null}

      <GlassButton
        title="Verify"
        onPress={verify}
        loading={loading}
        style={styles.primary}
      />

      <View style={styles.resend}>
        {seconds > 0 ? (
          <AppText variant="body" tone="muted">
            Resend code in {seconds}s
          </AppText>
        ) : (
          <Pressable onPress={resend} hitSlop={8}>
            <AppText variant="body" tone="accent" style={styles.bold}>
              Resend code
            </AppText>
          </Pressable>
        )}
      </View>

      <AppText variant="caption" tone="muted" style={styles.hint}>
        Demo mode: any 6-digit code works until the backend is connected.
      </AppText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: 24 },
  boxes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  box: {
    width: 48,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  error: { marginBottom: 8 },
  primary: { marginTop: 16 },
  resend: { alignItems: 'center', marginTop: 24 },
  hint: { textAlign: 'center', marginTop: 28 },
  bold: { fontWeight: '700' },
});
