'use client';

import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo } from 'react';

import { AUTH_TOKEN_KEY, REFRESH_TOKEN_KEY, type RoleType } from '@/lib/constants';
import { useUser } from '@/contexts/UserContext';

/**
 * Check if user is authenticated (has valid token)
 */
export function isAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  return !!Cookies.get(AUTH_TOKEN_KEY);
}

/**
 * Get the current auth token
 */
export function getAuthToken(): string | undefined {
  return Cookies.get(AUTH_TOKEN_KEY);
}

/**
 * Get the refresh token
 */
export function getRefreshToken(): string | undefined {
  return Cookies.get(REFRESH_TOKEN_KEY);
}

/**
 * Clear all auth tokens (logout)
 */
export function clearAuthTokens(): void {
  Cookies.remove(AUTH_TOKEN_KEY);
  Cookies.remove(REFRESH_TOKEN_KEY);
}

/**
 * Set auth tokens (login)
 */
export function setAuthTokens(accessToken: string, refreshToken: string): void {
  Cookies.set(AUTH_TOKEN_KEY, accessToken, {
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Strict',
  });
  Cookies.set(REFRESH_TOKEN_KEY, refreshToken, {
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Strict',
  });
}

/**
 * Hook to check auth status and provide auth utilities
 */
export function useAuth() {
  const router = useRouter();

  const isLoggedIn = useMemo(() => isAuthenticated(), []);

  const logout = useCallback(() => {
    clearAuthTokens();
    router.push('/login');
  }, [router]);

  return {
    isLoggedIn,
    logout,
    getAuthToken,
    getRefreshToken,
  };
}

/**
 * Hook to protect routes - redirects to login if not authenticated
 */
export function useRequireAuth(redirectTo = '/login') {
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace(redirectTo);
    }
  }, [router, redirectTo]);

  return isAuthenticated();
}

/**
 * Hook to redirect away from auth pages if already logged in
 */
export function useRedirectIfAuthenticated(redirectTo = '/') {
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated()) {
      router.replace(redirectTo);
    }
  }, [router, redirectTo]);

  return !isAuthenticated();
}

/**
 * Hook to protect routes based on user role - redirects if role doesn't match
 */
export function useRequireRole(
  allowedRoles: RoleType | RoleType[],
  options?: {
    redirectTo?: string;
    loadingComponent?: React.ReactNode;
  }
) {
  const router = useRouter();
  const { user, isLoading } = useUser();

  const rolesArray = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  useEffect(() => {
    // First check if user is authenticated
    if (!isAuthenticated()) {
      router.replace(options?.redirectTo || '/login');
      return;
    }

    // Wait for user data to load
    if (isLoading) {
      return;
    }

    // Check if user has required role
    if (user && !rolesArray.includes(user.role)) {
      router.replace('/'); // Redirect to home if role doesn't match
    }
  }, [user, isLoading, router, rolesArray, options?.redirectTo]);

  return {
    user,
    isLoading,
    hasAccess: user ? rolesArray.includes(user.role) : false,
  };
}
