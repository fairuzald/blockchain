import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive:
          'bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60',
        outline:
          'border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost:
          'hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50',
        link: 'text-primary underline-offset-4 hover:underline',
        pink: 'bg-[#F5167E] text-white hover:bg-[#d90d6b] shadow-[0px_10px_50px_rgba(61,55,241,0.25)]',
        purple:
          'bg-[#3D37F1] text-white hover:bg-[#3D37F1] hover:text-white shadow-[0px_10px_50px_rgba(61,55,241,0.25)]',
        purpleOutline:
          'border-2 border-[#3D37F1] text-[#3D37F1] hover:bg-[#3D37F1] hover:text-white shadow-[0px_10px_50px_rgba(61,55,241,0.25)]',
        ghostWhite: 'border border-white text-white hover:bg-white/10',
        filter: 'bg-[#F2F4FF] text-[#1D275F] hover:bg-[#dce2ff]',
        profileAction:
          'h-10 px-5 rounded-xl font-bold border-gray-200 text-slate-700 bg-white/60 hover:bg-white hover:text-[#3D37F1] hover:border-[#3D37F1] transition-all backdrop-blur-sm',
        profileCancel:
          'h-14 rounded-2xl font-bold text-slate-500 hover:bg-white hover:text-slate-900 border border-transparent hover:border-gray-200 transition-all',
        profileSave:
          'h-14 rounded-2xl bg-slate-900 hover:bg-[#3D37F1] text-white font-bold shadow-2xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-[1.02] transition-all',
      },
      size: {
        default: 'h-9 px-4 py-2 has-[>svg]:px-3',
        sm: 'h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5',
        lg: 'h-10 rounded-md px-6 has-[>svg]:px-4',
        icon: 'size-9',
        'icon-sm': 'size-8',
        'icon-lg': 'size-10',
      },
      shape: {
        default: 'rounded-md',
        pill: 'rounded-full',
        square: 'rounded-none',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      shape: 'default',
    },
  }
);

function Button({
  className,
  variant = 'default',
  size = 'default',
  shape = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-shape={shape}
      className={cn(buttonVariants({ variant, size, shape, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
