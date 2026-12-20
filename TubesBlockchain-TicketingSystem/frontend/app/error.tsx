'use client';

import { Button } from '@/components/ui/button';
import { H1, Typography } from '@/components/ui/typography';
import { AlertTriangle } from 'lucide-react';
import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error to error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-red-50 to-gray-100 px-4">
      <div className="max-w-md text-center space-y-6">
        <div className="w-20 h-20 mx-auto bg-red-100 rounded-full flex items-center justify-center">
          <AlertTriangle className="w-10 h-10 text-red-600" />
        </div>
        <div>
          <H1 className="text-gray-900 mb-2 text-center">
            Something went wrong!
          </H1>
          <Typography level="base" className="text-gray-600 text-center">
            We apologize for the inconvenience. An error occurred while loading
            this page.
          </Typography>
        </div>
        {error.digest && (
          <Typography level="xs" className="text-gray-400 font-mono">
            Error ID: {error.digest}
          </Typography>
        )}
        <div className="flex gap-3 justify-center">
          <Button
            onClick={reset}
            className="bg-[#3D37F1] hover:bg-[#2b25c5] text-white"
          >
            Try again
          </Button>
          <Button
            variant="outline"
            onClick={() => (window.location.href = '/')}
          >
            Go home
          </Button>
        </div>
      </div>
    </div>
  );
}
