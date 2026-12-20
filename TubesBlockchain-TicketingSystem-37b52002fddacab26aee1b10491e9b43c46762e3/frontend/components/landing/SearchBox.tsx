import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Typography } from '@/components/ui/typography';

export const SearchBox = () => {
  return (
    <div className="w-full max-w-5xl mx-auto bg-[#242565] rounded-2xl shadow-[0px_10px_50px_rgba(61,55,241,0.25)] p-4 md:p-8 flex flex-col md:flex-row justify-between items-center gap-6 z-20 relative">
      {/* Search Event */}
      <div className="flex flex-col gap-2 w-full md:w-1/3 border-b md:border-b-0 md:border-r border-[#7778B0]/50 pb-4 md:pb-0 md:pr-6">
        <Typography
          level="sm"
          weight="medium"
          className="text-white opacity-80 uppercase tracking-wider font-poppins"
        >
          Search Event
        </Typography>
        <Input
          variant="transparent"
          type="text"
          placeholder="Konser Jazz"
          className="text-xl font-bold p-0 h-auto font-poppins"
        />
        <div className="h-px w-full bg-[#7778B0] mt-1 hidden md:block opacity-0"></div>
      </div>

      {/* Place */}
      <div className="flex flex-col gap-2 w-full md:w-1/3 border-b md:border-b-0 md:border-r border-[#7778B0]/50 pb-4 md:pb-0 md:pr-6 md:pl-6">
        <Typography
          level="sm"
          weight="medium"
          className="text-white opacity-80 uppercase tracking-wider font-poppins"
        >
          Place
        </Typography>
        <Input
          variant="transparent"
          type="text"
          placeholder="Indonesia"
          defaultValue="Indonesia"
          className="text-xl font-bold p-0 h-auto font-poppins"
        />
      </div>

      {/* Time - Using Select Component */}
      <div className="flex flex-col gap-2 w-full md:w-1/3 md:pl-6">
        <Typography
          level="sm"
          weight="medium"
          className="text-white opacity-80 uppercase tracking-wider font-poppins"
        >
          Time
        </Typography>
        <Select>
          <SelectTrigger
            variant="transparent"
            className="w-full text-xl font-bold [&>span]:line-clamp-1 font-poppins"
          >
            <SelectValue placeholder="Any date" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any date</SelectItem>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="tomorrow">Tomorrow</SelectItem>
            <SelectItem value="this-week">This Week</SelectItem>
            <SelectItem value="this-month">This Month</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
