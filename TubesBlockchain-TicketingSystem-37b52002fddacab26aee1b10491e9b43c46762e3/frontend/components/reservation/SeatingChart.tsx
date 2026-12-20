'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Typography } from '@/components/ui/typography';
import { useMemo } from 'react';
import { DEFAULT_VENUE_CONFIG, MOCK_RESERVED_SEATS } from './constants';
import { SeatLegend } from './SeatLegend';
import { SeatSection } from './SeatSections';
import { Stage } from './Stage';
import { Seat, SectionConfig } from './types';
import { ZoomControls } from './ZoomControls';

interface SeatingChartProps {
  selectedSeats: Set<string>;
  onSeatSelect: (seat: Seat) => void;
  venueConfig?: typeof DEFAULT_VENUE_CONFIG;
  reservedSeats?: Set<string>;
}

export function SeatingChart({
  selectedSeats,
  onSeatSelect,
  venueConfig = DEFAULT_VENUE_CONFIG,
  reservedSeats = MOCK_RESERVED_SEATS,
}: SeatingChartProps) {
  // Group sections by position
  const {
    leftSections,
    centerTopSections,
    centerBottomSections,
    rightSections,
  } = useMemo(() => {
    const left: SectionConfig[] = [];
    const centerTop: SectionConfig[] = [];
    const centerBottom: SectionConfig[] = [];
    const right: SectionConfig[] = [];

    venueConfig.sections.forEach(section => {
      if (section.position === 'left') left.push(section);
      else if (section.position === 'right') right.push(section);
      else if (section.verticalPosition === 'top') centerTop.push(section);
      else centerBottom.push(section);
    });

    return {
      leftSections: left,
      centerTopSections: centerTop,
      centerBottomSections: centerBottom,
      rightSections: right,
    };
  }, [venueConfig.sections]);

  return (
    <Card className="overflow-hidden border-gray-200">
      <CardContent className="p-4 md:p-8 bg-white">
        {/* Stage */}
        <Stage />

        {/* Scrollable Seating Area */}
        <div
          className="overflow-x-auto overflow-y-visible scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
          style={{
            WebkitOverflowScrolling: 'touch',
          }}
        >
          <div
            className="inline-flex flex-col items-center gap-8 pb-4"
            style={{ minWidth: 'max-content', padding: '0 20px' }}
          >
            {/* Top Row: Left Wing + Center Top + Right Wing */}
            <div className="flex justify-center items-start gap-8 md:gap-16">
              {/* Left Sections */}
              {leftSections.length > 0 && (
                <div className="flex flex-col gap-4">
                  {leftSections.map(section => (
                    <SeatSection
                      key={section.id}
                      config={section}
                      selectedSeats={selectedSeats}
                      onSeatSelect={onSeatSelect}
                      reservedSeats={reservedSeats}
                    />
                  ))}
                </div>
              )}

              {/* Center Top Sections */}
              {centerTopSections.length > 0 && (
                <div className="flex flex-col gap-4">
                  {centerTopSections.map(section => (
                    <SeatSection
                      key={section.id}
                      config={section}
                      selectedSeats={selectedSeats}
                      onSeatSelect={onSeatSelect}
                      reservedSeats={reservedSeats}
                    />
                  ))}
                </div>
              )}

              {/* Right Sections */}
              {rightSections.length > 0 && (
                <div className="flex flex-col gap-4">
                  {rightSections.map(section => (
                    <SeatSection
                      key={section.id}
                      config={section}
                      selectedSeats={selectedSeats}
                      onSeatSelect={onSeatSelect}
                      reservedSeats={reservedSeats}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Center Bottom Sections */}
            {centerBottomSections.length > 0 && (
              <div className="flex justify-center gap-8">
                {centerBottomSections.map(section => (
                  <SeatSection
                    key={section.id}
                    config={section}
                    selectedSeats={selectedSeats}
                    onSeatSelect={onSeatSelect}
                    reservedSeats={reservedSeats}
                  />
                ))}
              </div>
            )}

            {/* Zoom Controls */}
            <ZoomControls />
          </div>
        </div>

        {/* Scroll hint for mobile */}
        <div className="md:hidden flex items-center justify-center gap-2 py-3 text-gray-400">
          <svg
            className="w-4 h-4 animate-pulse"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
            />
          </svg>
          <Typography level="xs" colorStyle="muted">
            Swipe to view all seats
          </Typography>
        </div>

        {/* Legend */}
        <SeatLegend />
      </CardContent>
    </Card>
  );
}
