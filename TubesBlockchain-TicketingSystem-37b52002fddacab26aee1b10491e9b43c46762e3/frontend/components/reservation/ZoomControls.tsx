'use client';

import { Minus, Plus } from 'lucide-react';

export function ZoomControls() {
  return (
    <div className="flex items-center justify-center gap-0 mt-8">
      <button className="w-12 h-12 flex items-center justify-center border border-[#E0E0E0] bg-white hover:bg-gray-50 transition-colors">
        <Plus className="w-5 h-5 text-gray-600" />
      </button>
      <button className="w-12 h-12 flex items-center justify-center border border-[#E0E0E0] bg-white hover:bg-gray-50 transition-colors border-l-0">
        <Minus className="w-5 h-5 text-gray-600" />
      </button>
    </div>
  );
}
