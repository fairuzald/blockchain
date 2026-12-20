import {
  Calendar,
  LayoutDashboard,
  Scan,
  Ticket,
  type LucideIcon,
} from 'lucide-react';

/**
 * User roles matching the backend API
 */
export const Role = {
  BUYER: 'BUYER',
  ORGANIZER: 'ORGANIZER',
  VENUE: 'VENUE',
  ADMIN: 'ADMIN',
} as const;

export type RoleType = (typeof Role)[keyof typeof Role];

/**
 * Human-readable labels for each role
 */
export const ROLE_LABELS: Record<RoleType, string> = {
  [Role.BUYER]: 'Buyer',
  [Role.ORGANIZER]: 'Organizer',
  [Role.VENUE]: 'Venue',
  [Role.ADMIN]: 'Admin',
};

/**
 * Authentication token cookie keys
 */
export const AUTH_REDACTED;
export const REFRESH_REDACTED;

/**
 * Quick Action Item Interface
 */
export interface QuickActionItem {
  label: string;
  href: string;
  description: string;
  icon: LucideIcon;
  color: string;
  accent: string;
  hoverBg?: string;
  barStyle?: boolean;
}

/**
 * Quick Actions Configuration
 */
export const QUICK_ACTIONS: Record<string, QuickActionItem[]> = {
  [Role.ORGANIZER]: [
    {
      label: 'Organizer Dashboard',
      href: '/organizer/dashboard',
      description: 'Manage events & analytics',
      icon: LayoutDashboard,
      color: 'text-slate-900',
      accent: 'bg-[#3D37F1]',
      hoverBg: 'group-hover:bg-slate-900',
    },
    {
      label: 'Manage Events',
      href: '/organizer/events',
      description: 'View and edit your events',
      icon: Calendar,
      color: 'text-slate-900',
      accent: 'bg-[#3D37F1]',
      hoverBg: 'group-hover:bg-slate-900',
    },
  ],
  [Role.VENUE]: [
    {
      label: 'Venue Scanner',
      href: '/venue/events',
      description: 'Check-in attendees',
      icon: Scan,
      color: 'text-slate-900',
      accent: 'bg-[#F5167E]',
      hoverBg: 'group-hover:bg-[#F5167E]',
    },
  ],
  [Role.BUYER]: [
    {
      label: 'Explore Events',
      href: '/events',
      description: 'Browse and discover events',
      icon: Calendar,
      color: 'text-slate-700',
      accent: 'bg-slate-900',
      barStyle: true,
    },
    {
      label: 'My Tickets',
      href: '/tickets',
      description: 'View your purchased tickets',
      icon: Ticket,
      color: 'text-slate-700',
      accent: 'bg-slate-900',
      barStyle: true,
    },
  ],
};
