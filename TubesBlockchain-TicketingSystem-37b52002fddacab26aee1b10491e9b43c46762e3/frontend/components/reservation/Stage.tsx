'use client';

import { Typography } from '@/components/ui/typography';

export function Stage() {
  return (
    <div className="flex flex-col items-center mb-12">
      {/* Stage glow effect */}
      <div className="relative">
        <div className="absolute -inset-4 bg-gradient-to-b from-[#5C5FCC]/30 via-[#3D37F1]/20 to-transparent blur-2xl rounded-full" />

        {/* Main stage */}
        <div
          className="relative w-[450px] h-[60px] flex items-center justify-center"
          style={{
            background: 'linear-gradient(180deg, #E8E8E8 0%, #D4D4D4 100%)',
            borderRadius: '100px 100px 12px 12px',
            boxShadow:
              '0 4px 20px rgba(0, 0, 0, 0.1), inset 0 2px 4px rgba(255, 255, 255, 0.5)',
          }}
        >
          {/* Stage front edge */}
          <div
            className="absolute bottom-0 left-0 right-0 h-3"
            style={{
              background: 'linear-gradient(180deg, #B8B8B8 0%, #9A9A9A 100%)',
              borderRadius: '0 0 12px 12px',
            }}
          />
          <Typography
            level="lg"
            weight="semibold"
            className="text-[#666666] tracking-widest uppercase"
          >
            Stage
          </Typography>
        </div>
      </div>

      {/* Stage direction indicator */}
      <div className="mt-4 flex items-center gap-2 text-gray-400">
        <div className="w-16 h-[1px] bg-gray-300" />
        <Typography level="xs" transform="uppercase" className="tracking-wider">
          Front
        </Typography>
        <div className="w-16 h-[1px] bg-gray-300" />
      </div>
    </div>
  );
}
