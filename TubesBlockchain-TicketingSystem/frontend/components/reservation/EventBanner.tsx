import { format } from 'date-fns';
import { Calendar, MapPin } from 'lucide-react';
import { EventResponse } from './types';

interface EventBannerProps {
  event: EventResponse | null;
  categoryName?: string;
}

export function EventBanner({ event, categoryName }: EventBannerProps) {
  if (!event) return null;

  // If we have a categoryName, use it. Otherwise, if categoryId looks like a GUID or internal ID, maybe default to 'Event' or hide it.
  const displayCategory =
    categoryName ||
    (event.categoryId?.startsWith('cat_') ? 'Event' : event.categoryId);

  return (
    <div className="relative rounded-2xl overflow-hidden bg-gray-900 text-white shadow-xl">
      {/* Background Image / Gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-gray-900 to-transparent z-10" />
      {event.images && event.images.length > 0 && (
        <img
          src={event.images[0].url}
          alt={event.name}
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
      )}

      {/* Content */}
      <div className="relative z-20 p-8 md:p-12">
        <div className="flex flex-col gap-4 max-w-2xl">
          {/* Tags/Category */}
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-primary/20 text-primary-400 rounded-full text-sm font-medium border border-primary/20 backdrop-blur-sm uppercase tracking-wide">
              {displayCategory}
            </span>
            {event.status === 'ACTIVE' && (
              <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm font-medium border border-green-500/20 backdrop-blur-sm">
                Active
              </span>
            )}
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-5xl font-bold font-heading leading-tight">
            {event.name}
          </h1>

          {/* Details */}
          <div className="flex flex-wrap gap-6 text-gray-300 mt-2">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary-400" />
              <span>
                {format(
                  new Date(event.eventStartDateTime),
                  'EEEE, MMMM d, yyyy'
                )}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary-400" />
              <span>
                {event.venue}, {event.city}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
