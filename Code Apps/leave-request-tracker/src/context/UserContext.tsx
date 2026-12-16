import { createContext, useContext, type ReactNode } from 'react';
import { ErrorState, LoadingState } from '../components/PageStates';
import { useAsync } from '../hooks/useAsync';
import { getCurrentUser } from '../services/leaveService';
import type { CurrentUser } from '../types/leave';

const UserContext = createContext<CurrentUser | null>(null);

/** Loads the signed-in user once and makes it available to every screen. */
export function UserProvider({ children }: { children: ReactNode }) {
  const { data: user, loading, error, reload } = useAsync(getCurrentUser, []);

  if (loading) return <LoadingState label="Signing you in..." fullPage />;
  if (error || !user) {
    return <ErrorState message={error ?? 'Could not load your profile.'} onRetry={reload} fullPage />;
  }
  return <UserContext.Provider value={user}>{children}</UserContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCurrentUser(): CurrentUser {
  const user = useContext(UserContext);
  if (!user) throw new Error('useCurrentUser must be used inside <UserProvider>.');
  return user;
}
