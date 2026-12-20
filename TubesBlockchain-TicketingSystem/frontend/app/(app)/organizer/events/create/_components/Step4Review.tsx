/* eslint-disable @typescript-eslint/no-explicit-any */
import { Checkbox } from '@/components/ui/checkbox';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form';
import { Label } from '@/components/ui/label';
import { H3, P } from '@/components/ui/typography';
import { format } from 'date-fns';
import { Check } from 'lucide-react';
import { UseFormReturn } from 'react-hook-form';

interface Step4Props {
  form: UseFormReturn<any>;
}

export function Step4Review({ form }: Step4Props) {
  const formValues = form.watch();

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-green-50 rounded-lg text-green-600">
          <Check className="w-6 h-6" />
        </div>
        <H3 className="text-xl font-bold text-gray-900">Review & Mint</H3>
      </div>

      <div className="bg-gray-50 p-6 rounded-xl space-y-4">
        {/* Summary Details */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-500">Event</Label>
            <P className="font-bold text-gray-900">{formValues.name}</P>
          </div>
          <div>
            <Label className="text-gray-500">Venue</Label>
            <P className="font-bold text-gray-900">
              {formValues.venueName}, {formValues.venueCity}
            </P>
          </div>
          <div>
            <Label className="text-gray-500">Start</Label>
            <P className="font-bold text-gray-900">
              {formValues.startDateTime
                ? format(new Date(formValues.startDateTime), 'PP p')
                : '-'}
            </P>
          </div>
          <div>
            <Label className="text-gray-500">Tiers</Label>
            <P className="font-bold text-gray-900">
              {formValues.tiers?.length || 0} Types
            </P>
          </div>
        </div>
      </div>

      <FormField
        control={form.control}
        name="termsAccepted"
        render={({ field }) => (
          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow-sm">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <div className="space-y-1 leading-none">
              <FormLabel>I accept the terms and conditions</FormLabel>
              <FormDescription>
                By publishing, you agree to the smart contract deployment fees
                and gas costs.
              </FormDescription>
            </div>
          </FormItem>
        )}
      />
    </div>
  );
}
