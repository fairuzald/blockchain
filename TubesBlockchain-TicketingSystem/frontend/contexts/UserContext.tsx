'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { UserProfileResponseDao } from '@/sdk/output/types.gen';
import { getApiUsersProfile } from '@/sdk/output/sdk.gen';
import { isAuthenticated, clearAuthTokens } from '@/lib/auth';
import type { RoleType } from '@/lib/constants';

interface UserContextType {
  user: UserProfileResponseDao | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfileResponseDao | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const router = useRouter();

  const fetchUser = async () => {
    if (!isAuthenticated()) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const response = await getApiUsersProfile();

      if (response.error) {
        throw new Error(response.error.message || 'Failed to fetch user profile');
      }

      if (response.data) {
        setUser(response.data.data || null);
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);

      // If unauthorized, clear tokens and redirect to login
      if (error.message.includes('401') || error.message.includes('Unauthorized')) {
        clearAuthTokens();
        router.push('/login');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <UserContext.Provider value={{ user, isLoading, error, refetch: fetchUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
