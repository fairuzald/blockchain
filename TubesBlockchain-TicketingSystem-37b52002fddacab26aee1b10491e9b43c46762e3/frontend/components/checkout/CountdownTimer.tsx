'use client';

import { Typography } from '@/components/ui/typography';
import { Clock } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CountdownTimerProps {
  initialMinutes?: number;
  onExpire?: () => void;
}

export function CountdownTimer({
  initialMinutes = 10,
  onExpire,
}: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(initialMinutes * 60);

  useEffect(() => {
    if (timeLeft <= 0) {
      onExpire?.();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onExpire]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds
    .toString()
    .padStart(2, '0')}`;

  const isUrgent = timeLeft < 60;

  return (
    <div
      className="flex items-center justify-center gap-2 px-3 py-3 rounded-lg"
      style={{ backgroundColor: '#F6F6F6' }}
    >
      <Clock className="w-6 h-6" style={{ color: '#B70404' }} />
      <Typography
        level="lg"
        weight="medium"
        className={isUrgent ? 'animate-pulse' : ''}
        style={{ color: '#B70404' }}
      >
        {formattedTime}
      </Typography>
    </div>
  );
}
