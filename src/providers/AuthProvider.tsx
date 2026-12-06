import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

type AuthContextValue = {
  status: AuthStatus;
  signIn: () => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type AuthProviderProps = {
  children: React.ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [status, setStatus] = useState<AuthStatus>('loading');

  useEffect(() => {
    const timer = setTimeout(() => {
      setStatus(prev => (prev === 'loading' ? 'signedOut' : prev));
    }, 1600);
    return () => clearTimeout(timer);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      signIn: () => setStatus('signedIn'),
      signOut: () => setStatus('signedOut'),
    }),
    [status],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
