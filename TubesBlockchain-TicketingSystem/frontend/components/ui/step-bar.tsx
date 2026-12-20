'use client';

import { Typography } from '@/components/ui/typography';
import { Check } from 'lucide-react';

export interface Step {
  id: string;
  label: string;
}

interface StepBarProps {
  steps: Step[];
  currentStep: number; // 0-indexed
  className?: string;
}

interface StepItemProps {
  step: Step;
  stepNumber: number;
  isCompleted: boolean;
  isCurrent: boolean;
  isLast: boolean;
}

function StepItem({
  step,
  stepNumber,
  isCompleted,
  isCurrent,
  isLast,
}: StepItemProps) {
  const isActive = isCompleted || isCurrent;

  return (
    <div className="flex items-start relative">
      <div className="flex items-center gap-5">
        {/* Step Circle */}
        <div
          className={`
            w-5 h-5 rounded-full border flex items-center justify-center
            ${isActive ? 'border-[#242B35]' : 'border-[#9D9D9D]'}
          `}
        >
          {isCompleted ? (
            <Check className="w-3 h-3 text-[#242B35]" strokeWidth={3} />
          ) : (
            <Typography
              level="xs"
              weight="medium"
              className={isActive ? 'text-[#242B35]' : 'text-[#9D9D9D]'}
            >
              {stepNumber}
            </Typography>
          )}
        </div>

        {/* Progress Line (not for last step) */}
        {!isLast && (
          <div className="w-[100px] h-[2px] rounded-lg bg-[#9D9D9D]">
            <div
              className={`h-full rounded-lg transition-all duration-300 ${
                isCompleted ? 'w-full bg-[#505050]' : 'w-0'
              }`}
            />
          </div>
        )}
      </div>

      {/* Label - positioned below the circle */}
      <Typography
        level="xs"
        weight="medium"
        className="absolute top-8 left-0 text-[#222222] whitespace-nowrap transform -translate-x-1/4"
      >
        {step.label}
      </Typography>
    </div>
  );
}

export function StepBar({ steps, currentStep, className = '' }: StepBarProps) {
  return (
    <div className={`flex items-start gap-0 pb-8 ${className}`}>
      {steps.map((step, index) => (
        <StepItem
          key={step.id}
          step={step}
          stepNumber={index + 1}
          isCompleted={index < currentStep}
          isCurrent={index === currentStep}
          isLast={index === steps.length - 1}
        />
      ))}
    </div>
  );
}

// Default checkout steps (3 steps)
export const CHECKOUT_STEPS: Step[] = [
  { id: 'event', label: 'Select Event' },
  { id: 'seats', label: 'Select Seat' },
  { id: 'payment', label: 'Payment' },
];
