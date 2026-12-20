import { Check } from 'lucide-react';

export function ProgressStepper({
  steps,
  currentStep,
}: {
  steps: { number: number; title: string; description: string }[];
  currentStep: number;
}) {
  return (
    <div className="mb-12">
      <div className="flex justify-between items-center relative gap-4">
        {/* Progress Bar Background */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-200 rounded-full z-0" />

        {/* Active Progress Bar */}
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-[#3D37F1] rounded-full z-0 transition-all duration-500"
          style={{
            width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
          }}
        />

        {steps.map(s => (
          <div
            key={s.number}
            className="relative z-10 flex flex-col items-center group cursor-default"
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center border-4 transition-all duration-300 ${
                currentStep >= s.number
                  ? 'bg-[#3D37F1] border-purple-100 text-white shadow-lg shadow-purple-500/30 scale-110'
                  : 'bg-white border-gray-200 text-gray-400'
              }`}
            >
              {currentStep > s.number ? (
                <Check className="w-5 h-5" />
              ) : (
                <span className="font-bold">{s.number}</span>
              )}
            </div>
            <span
              className={`absolute top-12 text-xs font-bold whitespace-nowrap transition-colors duration-300 ${
                currentStep >= s.number ? 'text-[#3D37F1]' : 'text-gray-400'
              }`}
            >
              {s.title}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
