import { Button } from '@/components/ui/button';
import { H2, Lead, Typography } from '@/components/ui/typography';
import Image from 'next/image';

export const CreateEventBanner = () => {
  return (
    <section className="container mx-auto px-4 md:px-16 py-12">
      <div className="relative bg-[#E0D5FC] bg-linear-to-r from-[#E0D5FC] to-[#EEE1FF] rounded-[30px] overflow-hidden">
        <div className="flex flex-col md:flex-row items-center min-h-[350px]">
          <div className="w-full md:w-1/2 h-[300px] md:h-[380px] relative order-2 md:order-1 mt-8 md:mt-0">
            {/* Illustration */}
            <Image
              src="https://cdni.iconscout.com/illustration/premium/thumb/create-event-4439059-3682977.png"
              alt="Create Event"
              fill
              className="object-contain object-bottom md:object-left-bottom md:scale-110 origin-bottom-left"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>

          <div className="w-full md:w-1/2 p-8 md:p-16 flex flex-col items-center md:items-start text-center md:text-left z-10 order-1 md:order-2">
            <H2 className="text-[#1D1D1D] mb-4 font-poppins">
              Make your own Event
            </H2>
            <Lead className="text-[#4A4A4A] mb-8 font-poppins">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit.
            </Lead>
            <Button
              variant="pink"
              shape="pill"
              className="px-10 h-14 font-poppins"
            >
              <Typography level="lg" weight="bold" className="text-inherit">Create Events</Typography>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
