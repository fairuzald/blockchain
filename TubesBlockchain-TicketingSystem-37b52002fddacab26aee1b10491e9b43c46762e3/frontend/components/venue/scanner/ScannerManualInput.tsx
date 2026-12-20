import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowRight, Hash } from 'lucide-react';

interface ScannerManualInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
}

export function ScannerManualInput({
  value,
  onChange,
  onSubmit,
  placeholder = 'Enter Ticket Token ID manually...',
}: ScannerManualInputProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="pointer-events-auto max-w-xl mx-auto w-full mb-6">
      <form onSubmit={handleSubmit}>
        <div className="bg-white/90 backdrop-blur-xl border border-white/20 p-2 pl-3 rounded-full shadow-2xl flex gap-3 items-center group focus-within:ring-2 ring-[#3D37F1]/50 transition-all">
          <Hash className="w-5 h-5 text-gray-400 group-focus-within:text-[#3D37F1]" />
          <Input
            value={value}
            onChange={e => onChange(e.target.value)}
            type="text"
            placeholder={placeholder}
            className="h-12 border-0 bg-transparent rounded-none focus-visible:ring-0 font-mono placeholder:text-gray-400 p-0"
          />
          <Button
            type="submit"
            size="icon"
            className="h-10 w-10 rounded-full bg-[#3D37F1] hover:bg-[#2b25c5] shadow-lg shrink-0"
          >
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </form>
    </div>
  );
}
