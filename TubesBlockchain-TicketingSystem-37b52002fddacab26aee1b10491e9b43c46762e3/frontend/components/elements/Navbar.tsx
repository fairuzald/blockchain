import { Button } from '@/components/ui/button';
import { Typography } from '@/components/ui/typography';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface NavbarProps {
  variant?: 'transparent' | 'solid';
  className?: string;
}

export const Navbar = ({ variant = 'solid', className }: NavbarProps) => {
  const isTransparent = variant === 'transparent';

  // Explicitly using !text-white to override any default Typography colors when transparent
  const textColor = isTransparent ? '!text-white' : 'text-[#242565]';
  const hoverColor = isTransparent
    ? 'hover:text-pink-300'
    : 'hover:text-[#F5167E]';

  const NAV_ITEMS = [
    { label: 'Explore Events', href: '/events' },
    { label: 'Organizer', href: '/organizer/dashboard' },
    { label: 'Venue Staff', href: '/venue/events' },
  ];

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
        {NAV_ITEMS.map(item => (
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
      </div>
    </header>
  );
};
