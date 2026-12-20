import { H2, Lead } from '@/components/ui/typography';
import Image from 'next/image';

const BRANDS = [
  'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg',
  'https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg',
  'https://upload.wikimedia.org/wikipedia/commons/e/e7/Instagram_logo_2016.svg',
  'https://upload.wikimedia.org/wikipedia/commons/8/81/LinkedIn_icon.svg',
  'https://upload.wikimedia.org/wikipedia/commons/6/69/Netflix_logo.svg',
  'https://upload.wikimedia.org/wikipedia/commons/0/08/Pinterest-logo.png',
  'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg',
];

export const BrandsSection = () => {
  return (
    <section className="container mx-auto px-4 md:px-16 py-16 text-center">
      <H2 className="text-[#242565] mb-4 font-sans">Join these brands</H2>
      <Lead className="text-[#6A6A6A] mb-12 max-w-2xl mx-auto font-sans">
        We&apos;ve had the pleasure of working with industry-defining brands.
        These are just some of them.
      </Lead>

      <div className="flex flex-wrap justify-center gap-12 items-center">
        {BRANDS.map((brand, i) => (
          <div
            key={i}
            className="w-32 h-16 relative grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300"
          >
            <Image
              src={brand}
              alt="Brand"
              fill
              className="object-contain"
              sizes="128px"
            />
          </div>
        ))}
      </div>
    </section>
  );
};
