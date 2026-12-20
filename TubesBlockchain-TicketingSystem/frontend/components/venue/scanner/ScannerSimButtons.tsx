import { Button } from '@/components/ui/button';

interface ScannerSimButtonsProps {
  onValid: () => void;
  onUsed: () => void;
  onInvalid: () => void;
}

export function ScannerSimButtons({
  onValid,
  onUsed,
  onInvalid,
}: ScannerSimButtonsProps) {
  return (
    <div className="mt-4 flex justify-center gap-3">
      <Button
        onClick={onValid}
        variant="secondary"
        className="h-8 rounded-full font-bold bg-white/80 backdrop-blur shadow-sm hover:bg-white text-green-600"
      >
        Sim Valid
      </Button>
      <Button
        onClick={onUsed}
        variant="secondary"
        className="h-8 rounded-full font-bold bg-white/80 backdrop-blur shadow-sm hover:bg-white text-orange-600"
      >
        Sim Used
      </Button>
      <Button
        onClick={onInvalid}
        variant="secondary"
        className="h-8 rounded-full font-bold bg-white/80 backdrop-blur shadow-sm hover:bg-white text-red-600"
      >
        Sim Invalid
      </Button>
    </div>
  );
}
