'use client';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { H4, Typography } from '@/components/ui/typography';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { PaymentMethod } from './types';

// ============================================================================
// ZOD SCHEMA (Zod 4 compatible)
// ============================================================================

const paymentMethodValues = ['paypal', 'mastercard', 'visa'] as const;

const paymentFormSchema = z.object({
  paymentMethod: z.enum(paymentMethodValues),
  cardNumber: z
    .string()
    .min(1, 'Card number is required')
    .regex(/^[\d\s]{13,19}$/, 'Please enter a valid card number'),
  expirationDate: z
    .string()
    .min(1, 'Expiration date is required')
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Please use MM/YY format'),
  cvv: z
    .string()
    .min(1, 'CVV is required')
    .regex(/^\d{3,4}$/, 'CVV must be 3 or 4 digits'),
  nameOnCard: z
    .string()
    .min(1, 'Name on card is required')
    .min(2, 'Name must be at least 2 characters'),
  discountCode: z.string().optional(),
});

type FormValues = z.infer<typeof paymentFormSchema>;

export interface PaymentFormValues extends FormValues {
  agreeToTerms: boolean;
}

// ============================================================================
// PAYMENT METHOD ICONS
// ============================================================================

const PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'paypal', name: 'Paypal', type: 'paypal' },
  { id: 'mastercard', name: 'Credit Card', type: 'mastercard' },
  { id: 'visa', name: 'Visa', type: 'visa' },
];

function PaypalIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path
        d="M7.076 21.337H2.47a.641.641 0 01-.633-.74L4.944 3.72a.773.773 0 01.763-.651h6.198c2.05 0 3.469.42 4.226 1.249.716.784.938 1.98.676 3.559l-.024.155v.458l.35.199c.604.344 1.036.805 1.283 1.37.257.588.336 1.31.236 2.147-.117.986-.392 1.844-.817 2.55a4.672 4.672 0 01-1.555 1.611c-.61.383-1.328.67-2.135.853-.783.178-1.667.268-2.63.268H10.02a1.162 1.162 0 00-1.148.982l-.03.173-.58 3.684-.023.127a.145.145 0 01-.143.123z"
        fill="#179BD7"
      />
      <path
        d="M18.306 7.136c-.014.092-.03.185-.048.28-1.036 5.327-4.586 7.17-9.119 7.17H6.813a1.124 1.124 0 00-1.11.952l-1.17 7.43-.339 2.158a.593.593 0 00.585.686h4.094a.986.986 0 00.974-.833l.04-.21.772-4.9.05-.27a.986.986 0 01.974-.834h.614c3.97 0 7.077-1.612 7.987-6.279.38-1.95.184-3.575-.822-4.718a3.925 3.925 0 00-1.118-.845l-.038.213z"
        fill="#222D65"
      />
      <path
        d="M17.173 6.694a8.31 8.31 0 00-1.027-.229 13.055 13.055 0 00-2.068-.151h-6.27a.988.988 0 00-.975.834L5.52 15.315l-.037.234a1.123 1.123 0 011.11-.952h2.326c4.534 0 8.084-1.842 9.12-7.17.03-.158.056-.311.077-.459a5.66 5.66 0 00-.856-.243l-.087-.031z"
        fill="#253B80"
      />
    </svg>
  );
}

function MastercardIcon() {
  return (
    <svg width="40" height="28" viewBox="0 0 40 28" fill="none">
      <rect
        x="0.5"
        y="0.5"
        width="39"
        height="27"
        rx="3.5"
        fill="white"
        stroke="#E5E7EB"
      />
      <circle cx="15" cy="14" r="8" fill="#EB001B" />
      <circle cx="25" cy="14" r="8" fill="#F79E1B" />
      <path d="M20 8.5a8 8 0 010 11" fill="#FF5F00" />
    </svg>
  );
}

function VisaIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="2" fill="#172B85" />
      <path d="M10.5 16L12 8h1.5l-1.5 8h-1.5z" fill="white" />
      <path
        d="M17.5 8l-1.8 5.5-.2-1-.7-3.5c-.1-.4-.4-.6-.7-.6h-2.3l-.1.3c.8.2 1.5.5 2 .8l1.7 5.4h1.6l2.4-7h-1.9z"
        fill="white"
      />
      <path
        d="M7.5 8l-2.4 5.5-.3-1.3-.7-3.2c-.1-.4-.4-.6-.7-.6H1l-.1.3C2 9 3 9.5 3.8 10.1L5.3 16h1.6l2.5-8h-1.9z"
        fill="white"
      />
    </svg>
  );
}

function PaymentMethodIcon({ type }: { type: PaymentMethod['type'] }) {
  switch (type) {
    case 'paypal':
      return <PaypalIcon />;
    case 'mastercard':
      return <MastercardIcon />;
    case 'visa':
      return <VisaIcon />;
  }
}

// ============================================================================
// PAYMENT FORM COMPONENT
// ============================================================================

interface PaymentFormProps {
  onSubmit: (data: PaymentFormValues) => void;
  isLoading?: boolean;
}

export function PaymentForm({ onSubmit, isLoading = false }: PaymentFormProps) {
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [termsError, setTermsError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      paymentMethod: 'mastercard',
      cardNumber: '',
      expirationDate: '',
      cvv: '',
      nameOnCard: '',
      discountCode: '',
    },
  });

  const handleSubmit = form.handleSubmit(data => {
    if (!agreeToTerms) {
      setTermsError('You must agree to the privacy policy');
      return;
    }
    setTermsError(null);
    onSubmit({ ...data, agreeToTerms });
  });

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-10">
        {/* Payment Details Header */}
        <div className="flex flex-col gap-10">
          <H4 color="primary">Payment Details</H4>

          {/* Payment Method Selection */}
          <FormField
            control={form.control}
            name="paymentMethod"
            render={({ field }) => (
              <FormItem>
                <div className="flex flex-col gap-6">
                  <div className="flex flex-wrap items-center gap-8">
                    {PAYMENT_METHODS.map(method => (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => field.onChange(method.id)}
                        className="flex items-center gap-2"
                      >
                        <PaymentMethodIcon type={method.type} />
                        <Typography
                          level="base"
                          weight="medium"
                          color="primary"
                        >
                          {method.name}
                        </Typography>
                        <div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                            field.value === method.id
                              ? 'border-[#3337BF] bg-[#3337BF]'
                              : 'border-gray-300'
                          }`}
                        >
                          {field.value === method.id && (
                            <Check className="w-4 h-4 text-white" />
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                  <FormMessage />
                  <Separator className="bg-[#E7E7E7]" />
                </div>
              </FormItem>
            )}
          />
        </div>

        {/* Form Fields */}
        <div className="flex flex-col gap-6">
          {/* Card Number */}
          <FormField
            control={form.control}
            name="cardNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-medium text-[#222222]">
                  Card Number
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="1234 5678 9012 3456"
                    className="h-12 px-4 border-[#6A6A6A] rounded-2xl"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Expiration Date & CVV */}
          <div className="flex gap-8">
            <FormField
              control={form.control}
              name="expirationDate"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel className="text-base font-medium text-[#222222]">
                    Expiration Date
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="MM/YY"
                      className="h-12 px-4 border-[#6A6A6A] rounded-2xl"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="cvv"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel className="text-base font-medium text-[#222222]">
                    CVV
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="123"
                      className="h-12 px-4 border-[#6A6A6A] rounded-2xl"
                      maxLength={4}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Name On Card */}
          <FormField
            control={form.control}
            name="nameOnCard"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-medium text-[#222222]">
                  Name On Card
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="John Doe"
                    className="h-12 px-4 border-[#6A6A6A] rounded-2xl"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Discount Code */}
          <FormField
            control={form.control}
            name="discountCode"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-medium text-[#222222]">
                  Discount Code
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter discount code"
                    className="h-12 px-4 border-[#6A6A6A] rounded-2xl"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Terms Agreement & Submit */}
        <div className="flex flex-col gap-6">
          {/* Checkbox (manual handling for Zod 4 compatibility) */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <Checkbox
                id="agreeToTerms"
                checked={agreeToTerms}
                onCheckedChange={checked => {
                  setAgreeToTerms(checked === true);
                  if (checked) setTermsError(null);
                }}
                className="w-5 h-5 data-[state=checked]:bg-[#3337BF] data-[state=checked]:border-[#3337BF]"
              />
              <label
                htmlFor="agreeToTerms"
                className="text-base font-medium text-[#222222] cursor-pointer"
              >
                By clicking this, I agree to Ticketer Privacy Policy
              </label>
            </div>
            {termsError && (
              <p className="text-destructive text-sm">{termsError}</p>
            )}
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            variant="purple"
            size="lg"
            className="w-full h-14 rounded-2xl"
            disabled={isLoading}
          >
            {isLoading ? 'Processing...' : 'Checkout'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
