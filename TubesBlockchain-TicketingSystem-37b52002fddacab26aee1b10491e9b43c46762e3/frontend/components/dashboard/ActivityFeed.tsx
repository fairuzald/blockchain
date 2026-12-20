import { Button } from '@/components/ui/button';
import { H4, Typography } from '@/components/ui/typography';
import { Activity, Filter } from 'lucide-react';
import Image from 'next/image';

export interface ActivityItem {
  id: string | number;
  user: string;
  userAvatar: string | null;
  action: string;
  event: string;
  time: string;
  amount?: string | null;
}

interface ActivityFeedProps {
  activities: ActivityItem[];
  title?: string;
  onViewAll?: () => void;
  onFilter?: () => void;
}

export function ActivityFeed({
  activities,
  title = 'Recent Activity',
  onViewAll,
  onFilter,
}: ActivityFeedProps) {
  return (
    <div className="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm h-fit">
      <div className="flex justify-between items-center mb-6">
        <H4 className="font-bold text-gray-900">{title}</H4>
        {onFilter && (
          <button
            onClick={onFilter}
            className="text-gray-400 hover:text-gray-600"
          >
            <Filter className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="relative space-y-8 pl-4">
        {/* Vertical timeline line */}
        <div className="absolute left-[27px] top-4 bottom-4 w-0.5 bg-gray-100" />

        {activities.map(activity => (
          <div key={activity.id} className="relative flex gap-4">
            <div className="relative z-10 w-11 h-11 rounded-full border-4 border-white shadow-sm overflow-hidden bg-gray-100 flex items-center justify-center shrink-0">
              {activity.userAvatar ? (
                <Image
                  src={activity.userAvatar}
                  alt={activity.user}
                  fill
                  className="object-cover"
                />
              ) : (
                <Activity className="w-5 h-5 text-gray-400" />
              )}
            </div>
            <div className="flex-1 py-1">
              <div className="flex justify-between items-start">
                <Typography level="sm" className="text-gray-900 font-medium">
                  <span className="font-bold">{activity.user}</span>{' '}
                  {activity.action}
                </Typography>
                <Typography
                  level="xs"
                  className="text-gray-400 whitespace-nowrap ml-2"
                >
                  {activity.time}
                </Typography>
              </div>
              <Typography level="xs" className="text-gray-500 mb-1">
                {activity.event}
              </Typography>
              {activity.amount && (
                <Typography
                  level="xs"
                  className={`font-bold px-2 py-0.5 rounded ${
                    activity.amount.startsWith('+')
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {activity.amount}
                </Typography>
              )}
            </div>
          </div>
        ))}
      </div>

      {onViewAll && (
        <Button
          variant="ghost"
          onClick={onViewAll}
          className="w-full mt-6 text-gray-500 hover:text-gray-900"
        >
          View All
        </Button>
      )}
    </div>
  );
}
