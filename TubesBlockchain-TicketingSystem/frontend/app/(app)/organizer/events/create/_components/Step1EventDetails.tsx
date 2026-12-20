/* eslint-disable @typescript-eslint/no-explicit-any */
import { Button } from '@/components/ui/button';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { H3, Typography } from '@/components/ui/typography';
import { Plus, Ticket, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { UseFormReturn } from 'react-hook-form';

interface Step1Props {
  form: UseFormReturn<any>;
  categories: Array<{ id: string; name: string; iconUrl?: string }>;
  loadingCategories?: boolean;
  onAddCategory: () => void;
}

export function Step1EventDetails({
  form,
  categories,
  loadingCategories,
  onAddCategory,
}: Step1Props) {
  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png, image/jpeg, image/jpg';
    input.multiple = true;

    input.onchange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      const files = target.files;
      if (files && files.length > 0) {
        Array.from(files).forEach(file => {
          if (file.size > 5 * 1024 * 1024) {
            alert(`File ${file.name} is too large (max 5MB)`);
            return;
          }

          const reader = new FileReader();
          reader.onload = event => {
            if (event.target?.result) {
              const currentImages = form.getValues('images') || [];
              form.setValue('images', [
                ...currentImages,
                event.target!.result as string,
              ]);
            }
          };
          reader.readAsDataURL(file);
        });
      }
    };

    input.click();
  };

  const removeImage = (index: number) => {
    const currentImages = form.getValues('images') || [];
    form.setValue(
      'images',
      currentImages.filter((_: any, i: number) => i !== index)
    );
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-50 rounded-lg text-[#3D37F1]">
          <Ticket className="w-6 h-6" />
        </div>
        <H3 className="text-xl font-bold text-gray-900">Event Details</H3>
      </div>

      <FormField
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Event Name <span className="text-red-500">*</span>
            </FormLabel>
            <FormControl>
              <Input
                placeholder="e.g. Taylor Swift: The Eras Tour"
                className="bg-gray-50 border-gray-200 h-12 text-lg"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="category"
        render={({ field }) => (
          <FormItem>
            <div className="flex items-center justify-between">
              <FormLabel>
                Category <span className="text-red-500">*</span>
              </FormLabel>
              <Button
                type="button"
                variant="link"
                className="h-auto p-0 text-[#3D37F1] text-xs"
                onClick={onAddCategory}
              >
                + Create New Category
              </Button>
            </div>
            <Select onValueChange={field.onChange} value={field.value}>
              <FormControl>
                <SelectTrigger className="bg-gray-50 border-gray-200 h-12 relative z-20">
                  <SelectValue
                    placeholder={
                      loadingCategories
                        ? 'Loading categories...'
                        : 'Select Category'
                    }
                  />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat.id} value={cat.id}>
                    <div className="flex items-center gap-2">
                      {cat.iconUrl && (
                        <Image
                          src={cat.iconUrl}
                          alt={cat.name}
                          width={20}
                          height={20}
                          className="rounded-full object-cover"
                        />
                      )}
                      {cat.name}
                    </div>
                  </SelectItem>
                ))}
                {categories.length === 0 && !loadingCategories && (
                  <div className="p-2 text-sm text-gray-500 text-center">
                    No categories found
                  </div>
                )}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Description <span className="text-red-500">*</span>
            </FormLabel>
            <FormControl>
              <Textarea
                placeholder="Describe your event..."
                className="bg-gray-50 border-gray-200 min-h-[150px]"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="space-y-3">
        <Label className="text-gray-700">Event Images (Gallery)</Label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {form.watch('images')?.map((img: string, idx: number) => (
            <div
              key={idx}
              className="relative aspect-square rounded-xl overflow-hidden group"
            >
              <Image src={img} alt="Event" fill className="object-cover" />
              <button
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <div
            onClick={handleImageUpload}
            className="aspect-square border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-center bg-gray-50 hover:bg-white hover:border-[#3D37F1] hover:text-[#3D37F1] transition-all cursor-pointer text-gray-400 gap-2"
          >
            <Plus className="w-8 h-8" />
            <span className="text-xs font-bold">Add Image</span>
          </div>
        </div>
        <Typography level="xs" className="text-gray-400">
          Supported: JPG, PNG (Max 5MB)
        </Typography>
      </div>
    </div>
  );
}
