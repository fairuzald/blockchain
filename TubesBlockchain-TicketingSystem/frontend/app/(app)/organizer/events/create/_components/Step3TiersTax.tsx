/* eslint-disable @typescript-eslint/no-explicit-any */
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { H3, H4, P } from '@/components/ui/typography';
import { DollarSign, Info, Loader2, X } from 'lucide-react';
import { UseFormReturn, useFieldArray } from 'react-hook-form';

interface Step3Props {
  form: UseFormReturn<any>;
  oracleStatus?: 'idle' | 'fetching' | 'success' | 'error';
  loadingTax?: boolean;
}

export function Step3TiersTax({ form, oracleStatus, loadingTax }: Step3Props) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'tiers',
  });

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-green-50 rounded-lg text-green-600">
          <DollarSign className="w-6 h-6" />
        </div>
        <H3 className="text-xl font-bold text-gray-900">Tiers & Tax</H3>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <Label className="text-gray-700">Ticket Tiers</Label>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              append({
                tier_name: '',
                description: '',
                price: '0',
                max_capacity: 100,
                requiresSeat: false,
              })
            }
            className="text-sm"
          >
            + Add Tier
          </Button>
        </div>

        {fields.map((field, index) => (
          <div
            key={field.id}
            className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-4 relative"
          >
            {fields.length > 1 && (
              <button
                type="button"
                onClick={() => remove(index)}
                className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name={`tiers.${index}.tier_name`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tier Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. VIP"
                        className="bg-white"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`tiers.${index}.price`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price (ETH)</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="0.05"
                        className="bg-white"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name={`tiers.${index}.description`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Includes meet & greet..."
                      className="bg-white"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name={`tiers.${index}.max_capacity`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Capacity</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        className="bg-white"
                        {...field}
                        onChange={e =>
                          field.onChange(
                            e.target.value ? Number(e.target.value) : 0
                          )
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`tiers.${index}.requiresSeat`}
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow-sm bg-white mt-1.5">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Seated?</FormLabel>
                      <FormDescription>Require seat selection</FormDescription>
                    </div>
                  </FormItem>
                )}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
        <div className="flex items-center gap-2 mb-2">
          <Info className="w-5 h-5 text-blue-600" />
          <H4 className="text-base font-bold text-blue-900">
            Automated Tax Compliance
          </H4>
        </div>
        <P className="text-sm text-blue-700 mb-3">
          Based on your venue location (
          <span className="font-bold">
            {form.watch('venueCity') || 'Unknown'}
          </span>
          ), the system has fetched the local entertainment tax rate from the
          government oracle.
        </P>
        <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-blue-100">
          <span className="text-gray-600 font-medium">Applicable Tax Rate</span>
          <div className="flex items-center gap-2">
            {(oracleStatus === 'fetching' || loadingTax) && (
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            )}
            <span className="text-xl font-bold text-gray-900">
              {form.watch('taxRate').toFixed(1)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
