import { Button } from '@/components/ui/button';
import { Typography } from '@/components/ui/typography';
import { format } from 'date-fns';
import { MapPin, Ticket } from 'lucide-react';

interface TicketSchedule {
  id: string;
  date: Date;
  venueName: string;
  availableTickets: number;
  priceFrom: number;
  eventTitle: string;
  eventSubtitle: string;
}

interface TicketScheduleCardProps {
  schedule: TicketSchedule;
  onSelect: (scheduleId: string) => void;
}

export const TicketScheduleCard = ({
  schedule,
  onSelect,
}: TicketScheduleCardProps) => {
  const dayOfWeek = format(schedule.date, 'EEE').toUpperCase();
  const dateString = format(schedule.date, 'dd MMM');
  const timeString = format(schedule.date, 'hh:mm a');

  return (
    <div className="flex flex-row items-center w-full">
      {/* Date Badge - Purple Sidebar */}
      <div className="flex flex-col justify-between items-center p-4 gap-4 w-[88px] h-[142px] bg-[#3337BF] rounded-l-xl">
        <Typography
          level="sm"
          className="text-white text-center leading-[17px]"
        >
          {dateString}
        </Typography>
        <Typography
          level="sm"
          className="text-white text-center leading-[17px]"
        >
          {dayOfWeek}
        </Typography>
        <Typography
          level="sm"
          className="text-white text-center leading-[17px]"
        >
          {timeString}
        </Typography>
      </div>

      {/* Ticket Details */}
      <div className="flex flex-row justify-between items-end p-4 flex-1 h-[142px] border border-l-0 border-[#CECECE] rounded-r-xl">
        {/* Left - Event Info */}
        <div className="flex flex-col gap-4 flex-1">
          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <Typography
              level="base"
              weight="medium"
              className="text-[#222222] leading-[19px]"
            >
              {schedule.eventTitle}
            </Typography>
            <Typography
              level="sm"
              className="text-[#505050] leading-[17px]"
            >
              {schedule.eventSubtitle}
            </Typography>
          </div>

          {/* Meta Info */}
          <div className="flex flex-col gap-3">
            {/* Location */}
            <div className="flex flex-row items-center gap-2">
              <MapPin className="w-5 h-5 text-[#222222]" />
              <Typography
                level="sm"
                className="text-[#222222] leading-[17px]"
              >
                {schedule.venueName}
              </Typography>
            </div>

            {/* Tickets Available */}
            <div className="flex flex-row items-center gap-2">
              <Ticket className="w-5 h-5 text-[#222222]" />
              <Typography
                level="sm"
                className="text-[#222222] leading-[17px]"
              >
                {schedule.availableTickets} Tickets Available!
              </Typography>
            </div>
          </div>
        </div>

        {/* Right - Price and Button */}
        <div className="flex flex-col items-center gap-4 w-[130px]">
          <Typography
            level="sm"
            className="text-[#505050] leading-[17px]"
          >
            From {schedule.priceFrom.toFixed(4)} ETH / person
          </Typography>
          <Button
            variant="outline"
            onClick={() => onSelect(schedule.id)}
            className="w-full h-8 px-6 rounded-2xl border-[#3337BF] text-[#3337BF] hover:bg-[#3337BF] hover:text-white"
          >
            <Typography level="sm" className="text-inherit">Get Ticket</Typography>
          </Button>
        </div>
      </div>
    </div>
  );
};
