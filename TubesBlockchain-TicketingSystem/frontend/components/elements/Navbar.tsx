'use client';

import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Typography } from '@/components/ui/typography';
import { clearAuthTokens, isAuthenticated } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
import { useUser } from '@/contexts/UserContext';
import { Role, type RoleType, QUICK_ACTIONS } from '@/lib/constants';

interface NavbarProps {
  variant?: 'transparent' | 'solid';
  className?: string;
}

export const Navbar = ({ variant = 'solid', className }: NavbarProps) => {
  const router = useRouter();
  const isTransparent = variant === 'transparent';
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Try to get user context, but handle case where it's not available
  let user = null;
  try {
    const userContext = useUser();
    user = userContext?.user;
  } catch {
    // UserContext not available (e.g., on public pages outside (app))
    user = null;
  }

  // Check auth state on mount and when window gets focus
  useEffect(() => {
    const checkAuth = () => setIsLoggedIn(isAuthenticated());
    checkAuth();

    window.addEventListener('focus', checkAuth);
    return () => window.removeEventListener('focus', checkAuth);
  }, []);

  // Build nav items dynamically from QUICK_ACTIONS based on user role
  const visibleNavItems = useMemo(() => {
    const items = [
      { label: 'Explore Events', href: '/events' }, // Always show - public
    ];

    // Add role-specific items from QUICK_ACTIONS
    if (user?.role && QUICK_ACTIONS[user.role]) {
      const roleActions = QUICK_ACTIONS[user.role]
        .filter(action => action.href !== '/events') // Don't duplicate "Explore Events"
        .map(action => ({
          label: action.label,
          href: action.href,
        }));
      items.push(...roleActions);
    }

    return items;
  }, [user?.role]);

  const handleLogout = () => {
    clearAuthTokens();
    setIsLoggedIn(false);
    router.push('/'); // Redirect to homepage after logout
  };

  // Explicitly using !text-white to override any default Typography colors when transparent
  const textColor = isTransparent ? '!text-white' : 'text-[#242565]';
  const hoverColor = isTransparent
    ? 'hover:text-pink-300'
    : 'hover:text-[#F5167E]';

  return (
    <header
      className={cn(
        'w-full px-4 md:px-16 py-6 flex justify-between items-center z-50',
        isTransparent
          ? 'absolute top-0 left-0 bg-transparent'
          : 'bg-white shadow-sm',
        className
      )}
    >
      <div className="flex items-center gap-2">
        <Link href="/">
          <Typography
            level="2xl"
            weight="bold"
            className={cn('font-poppins', textColor)}
          >
            TixChain
          </Typography>
        </Link>
      </div>

      <nav className="hidden md:flex gap-8 font-medium">
        {visibleNavItems.map(item => (
          <Link
            key={item.label}
            href={item.href}
            className={cn(
              'transition-colors font-poppins',
              textColor,
              hoverColor
            )}
          >
            <Typography
              level="base"
              className={cn('text-inherit font-semibold')}
            >
              {item.label}
            </Typography>
          </Link>
        ))}
      </nav>

      <div className="flex gap-4 items-center">
        {isLoggedIn ? (
          <>
            {user?.role === Role.BUYER && (
              <Link href="/tickets">
                <Typography
                  level="base"
                  className={cn(
                    'hidden md:block transition-colors font-medium font-poppins cursor-pointer',
                    textColor,
                    hoverColor
                  )}
                >
                  My Tickets
                </Typography>
              </Link>
            )}

            <Link href="/profile">
              <Button
                variant={isTransparent ? 'ghostWhite' : 'outline'}
                shape="pill"
                className={cn(
                  'px-6 transition-all font-poppins',
                  !isTransparent &&
                    'border-[#242565] text-[#242565] hover:bg-[#242565] hover:text-white'
                )}
              >
                My Account
              </Button>
            </Link>

            <Button
              variant="ghost"
              onClick={handleLogout}
              className={cn(
                'hidden md:block transition-colors font-medium font-poppins',
                textColor,
                hoverColor
              )}
            >
              Logout
            </Button>
          </>
        ) : (
          <>
            <Link
              href="/login"
              className={cn(
                'hidden md:block transition-colors font-medium font-poppins',
                textColor,
                hoverColor
              )}
            >
              <Typography level="base" className={cn('text-inherit')}>
                Login
              </Typography>
            </Link>

            <Link href="/register">
              <Button
                variant={isTransparent ? 'ghostWhite' : 'default'}
                shape="pill"
                className={cn(
                  'px-6 transition-all font-poppins',
                  !isTransparent && 'bg-[#3337BF] hover:bg-[#2b2fa3] text-white'
                )}
              >
                Sign Up
              </Button>
            </Link>
          </>
        )}
      </div>
    </header>
  );
};
