import { H4, Typography } from '@/components/ui/typography';
import { Download, LucideIcon, Plus, TrendingUp, Users } from 'lucide-react';

interface QuickAction {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
}

interface QuickActionsProps {
  title?: string;
  actions?: QuickAction[];
}

const defaultActions: QuickAction[] = [
  { icon: Plus, label: 'New Event' },
  { icon: Download, label: 'Export' },
  { icon: TrendingUp, label: 'Promote' },
  { icon: Users, label: 'Team' },
];

export function QuickActions({
  title = 'Quick Actions',
  actions = defaultActions,
}: QuickActionsProps) {
  return (
    <div className="bg-gradient-to-br from-[#1A1B4B] to-purple-900 rounded-[2rem] p-6 text-white shadow-xl shadow-purple-900/20 relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10" />

      <H4 className="font-bold mb-4 relative z-10 text-white">{title}</H4>
      <div className="grid grid-cols-2 gap-3 relative z-10">
        {actions.map((action, idx) => (
          <button
            key={idx}
            onClick={action.onClick}
            className="flex flex-col items-center justify-center p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all border border-white/10"
          >
            <action.icon className="w-6 h-6 mb-2" />
            <Typography level="xs" className="font-semibold">
              {action.label}
            </Typography>
          </button>
        ))}
      </div>
    </div>
  );
}
