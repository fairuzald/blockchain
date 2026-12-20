import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/lib/utils';

const inputVariants = cva(
  'flex h-9 w-full border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'border-input bg-transparent',
        pillWhite:
          'bg-white border-[#F1F1F1] focus-visible:ring-[#F5167E] text-black',
        transparent:
          'bg-transparent border-0 shadow-none text-white placeholder:text-white/50 focus-visible:ring-0',
        auth: 'border border-[#6A6A6A] bg-transparent text-[#222222] placeholder:text-[#505050] rounded-2xl h-[40px]',
        profileIdentity:
          'bg-white/50 border-slate-200 focus-visible:border-[#3D37F1] rounded-2xl text-slate-900',
        profileContact:
          'bg-gray-50 border-gray-200 rounded-xl font-medium text-slate-900',
        profileWallet:
          'bg-white/5 border-white/10 rounded-xl font-mono text-sm text-white/70 focus-visible:ring-0 placeholder:text-white/20',
      },
      shape: {
        default: 'rounded-md',
        pill: 'rounded-full',
      },
    },
    defaultVariants: {
      variant: 'default',
      shape: 'default',
    },
  }
);

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement>,
    VariantProps<typeof inputVariants> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, shape, variant, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(inputVariants({ variant, shape, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export { Input, inputVariants };
