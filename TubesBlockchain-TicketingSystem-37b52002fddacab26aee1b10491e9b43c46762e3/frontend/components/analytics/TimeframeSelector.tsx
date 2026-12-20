interface TimeframeSelectorProps {
  options?: string[];
  selected?: string;
  onChange?: (value: string) => void;
}

export function TimeframeSelector({
  options = ['1D', '7D', '1M', 'All'],
  selected = '7D',
  onChange,
}: TimeframeSelectorProps) {
  return (
    <div className="flex bg-gray-100 p-1 rounded-xl">
      {options.map(option => (
        <button
          key={option}
          onClick={() => onChange?.(option)}
          className={`px-3 py-1 font-bold rounded-lg transition-all ${
            option === selected
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
