'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import {
  AlignLeft,
  Calendar as CalendarIcon,
  ImageIcon,
  LayoutGrid,
  Loader2,
  MapPin,
  Percent,
  Plus,
  Ticket,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import * as z from 'zod';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { safeApiCall } from '@/lib/api';
import { cn } from '@/lib/utils';
import { getApiCategories, postApiCategories } from '@/sdk/output/sdk.gen';

const ticketTierSchema = z.object({
  id: z.string().optional(),
  tierName: z.string().min(1, 'Tier Name is required'),
  description: z.string().optional(),
  price: z.number().min(0, 'Price must be 0 or greater'),
  maxCapacity: z.number().int().min(1, 'Capacity must be at least 1'),
  requiresSeat: z.boolean().default(false),
  isActive: z.boolean().optional(),
  _isNew: z.boolean().optional(),
  _isDeleted: z.boolean().optional(),
});

const eventFormSchema = z
  .object({
    name: z.string().min(5, 'Event Name must be at least 5 characters'),
    description: z
      .string()
      .min(20, 'Description must be at least 20 characters'),
    categoryId: z.string().min(1, 'Category is required'),
    venue: z.string().min(1, 'Venue Name is required'),
    city: z.string().min(1, 'City is required'),
    address: z.string().optional(),
    startDateTime: z.date(),
    endDateTime: z.date(),
    taxRate: z.number().min(0).max(100).default(0),
    isPublished: z.boolean().default(false),
    images: z.array(z.string()).optional(),
    ticketTiers: z
      .array(ticketTierSchema)
      .min(1, 'At least one ticket tier is required'),
  })
  .refine(data => data.endDateTime > data.startDateTime, {
    message: 'End date must be after start date',
    path: ['endDateTime'],
  });

export type EventFormValues = z.infer<typeof eventFormSchema>;

export interface TicketTier {
  id?: string;
  tierName: string;
  description?: string;
  price: number;
  maxCapacity: number;
  requiresSeat: boolean;
  isActive?: boolean;
  _isNew?: boolean;
  _isDeleted?: boolean;
}

interface EventFormProps {
  initialData?: EventFormValues & { id?: string; status?: string };
  isEdit?: boolean;
  isView?: boolean;
  hideHeader?: boolean;
  onSubmit?: (data: EventFormValues) => void;
  onCancel?: () => void;
  isLoading?: boolean;
}

export function EventForm({
  initialData,
  isEdit = false,
  isView = false,
  hideHeader = false,
  onSubmit,
  onCancel,
  isLoading = false,
}: EventFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isCreateCategoryOpen, setIsCreateCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryIcon, setNewCategoryIcon] = useState('');

  const { data: categories = [], isLoading: isCategoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const result = await safeApiCall(getApiCategories(), {
        silent: true,
      });
      return result?.categories || [];
    },
    staleTime: 300000,
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (data: { name: string; iconUrl: string }) => {
      const response = await postApiCategories({
        body: data,
      });
      if (response.error)
        throw new Error(response.error.message || 'Failed to create category');
      return response.data;
    },
    onSuccess: data => {
      toast.success('Category created successfully!');
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setIsCreateCategoryOpen(false);
      setNewCategoryName('');
      setNewCategoryIcon('');
      if (data?.data?.id) {
        form.setValue('categoryId', data.data.id);
      }
    },
    onError: error => {
      toast.error(error.message || 'Failed to create category');
    },
  });

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) {
      toast.error('Category name is required');
      return;
    }

    const iconUrl =
      newCategoryIcon.trim() ||
      'https://cdn-icons-png.flaticon.com/512/1179/1179069.png';

    createCategoryMutation.mutate({
      name: newCategoryName,
      iconUrl,
    });
  };

  const [imagePreviews, setImagePreviews] = useState<string[]>(
    initialData?.images || []
  );

  const form = useForm({
    resolver: zodResolver(eventFormSchema),
    defaultValues: initialData || {
      name: '',
      description: '',
      categoryId: '',
      venue: '',
      city: '',
      address: '',
      taxRate: 11,
      isPublished: false,
      images: [],
      ticketTiers: [
        {
          tierName: 'General Admission',
          price: 0,
          maxCapacity: 100,
          requiresSeat: false,
        },
      ],
    },
  });

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: 'ticketTiers',
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      const newPreviews = newFiles.map(file => URL.createObjectURL(file));
      setImagePreviews(prev => [...prev, ...newPreviews]);
      const currentImages = form.getValues('images') || [];
      form.setValue('images', [...currentImages, ...newPreviews]);
    }
  };

  const removeImage = (index: number) => {
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
    const currentImages = form.getValues('images') || [];
    if (Array.isArray(currentImages)) {
      form.setValue(
        'images',
        currentImages.filter((_, i) => i !== index)
      );
    }
  };

  const handleAddTier = () => {
    append({
      tierName: '',
      price: 0,
      maxCapacity: 100,
      requiresSeat: false,
      _isNew: true,
    });
  };

  const handleRemoveTier = (index: number) => {
    const tier = fields[index];
    if (tier.id && isEdit) {
      update(index, { ...tier, _isDeleted: true });
    } else {
      remove(index);
    }
  };

  const handleSubmit = (data: EventFormValues) => {
    if (onSubmit) onSubmit(data);
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      router.back();
    }
  };

  const isReadOnly = isView;
  const coverImage = imagePreviews.length > 0 ? imagePreviews[0] : null;
  const visibleFields = fields.filter(field => !field._isDeleted);

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="w-full relative"
      >
        {!hideHeader && (
          <div className="relative w-full h-48 md:h-64 rounded-t-3xl overflow-hidden -mb-12 group shadow-2xl">
            {coverImage ? (
              <>
                <Image
                  src={coverImage}
                  alt="Cover"
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/60" />
              </>
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-[#3D37F1] to-[#F5167E] opacity-90 relative">
                <div className="absolute inset-0 flex items-center justify-center text-white/50">
                  <ImageIcon className="w-16 h-16" />
                </div>
              </div>
            )}

            <div className="absolute bottom-16 left-6 md:left-10 text-white z-10">
              <Badge className="bg-white/20 hover:bg-white/30 backdrop-blur-md border-0 text-white mb-2 shadow-lg">
                {isView ? 'Event Details' : isEdit ? 'Edit Mode' : 'Draft'}
              </Badge>
            </div>
          </div>
        )}

        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-2xl shadow-gray-200 border border-gray-100">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          placeholder="Event Title..."
                          className="text-3xl md:text-4xl font-black border-none px-0 shadow-none focus-visible:ring-0 placeholder:text-gray-300 h-auto bg-transparent text-gray-900"
                          {...field}
                          disabled={isReadOnly}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="h-px w-full bg-gray-100 my-4" />

                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center gap-2 mb-2 text-gray-500 font-medium">
                          <AlignLeft className="w-4 h-4 text-[#3D37F1]" />
                          About The Event
                        </div>
                        <FormControl>
                          <Textarea
                            placeholder="Tell your attendees what this event is about..."
                            className="min-h-[200px] border-gray-100 bg-gray-50/50 rounded-2xl resize-none focus:bg-white focus:border-[#3D37F1]/30 transition-all p-4 text-base leading-relaxed"
                            {...field}
                            disabled={isReadOnly}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-3">
                    <div className="flex items-center gap-2 mb-2 text-gray-500 font-medium">
                      <ImageIcon className="w-4 h-4 text-[#F5167E]" />
                      Event Gallery
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {!isReadOnly && (
                        <div className="aspect-square rounded-2xl border-2 border-dashed border-gray-200 hover:border-[#3D37F1] hover:bg-gray-50/50 transition-all flex flex-col items-center justify-center cursor-pointer relative group overflow-hidden">
                          <Input
                            type="file"
                            className="absolute inset-0 opacity-0 z-20 cursor-pointer"
                            multiple
                            accept="image/*"
                            onChange={handleImageUpload}
                          />
                          <div className="bg-white p-3 rounded-full shadow-sm mb-2 group-hover:scale-110 transition-transform">
                            <Upload className="w-5 h-5 text-[#3D37F1]" />
                          </div>
                          <span className="text-xs font-semibold text-gray-400">
                            Add Image
                          </span>
                        </div>
                      )}

                      {imagePreviews.map((src, index) => (
                        <div
                          key={index}
                          className="aspect-square rounded-2xl overflow-hidden relative group shadow-md border border-gray-100"
                        >
                          <Image
                            src={src}
                            alt="Gallery"
                            fill
                            className="object-cover"
                          />
                          {!isReadOnly && (
                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50 shadow-sm"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}

                      {imagePreviews.length === 0 && isReadOnly && (
                        <div className="aspect-square rounded-2xl border border-dashed border-gray-200 flex items-center justify-center text-gray-400 col-span-2">
                          No images available
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-2xl shadow-gray-200 border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-2 text-lg font-bold text-gray-900">
                    <div className="p-2 bg-green-50 rounded-xl text-green-600">
                      <Ticket className="w-5 h-5" />
                    </div>
                    Ticket Tiers
                  </div>
                  {!isReadOnly && (
                    <Button
                      type="button"
                      onClick={handleAddTier}
                      className="rounded-xl bg-gray-900 text-white hover:bg-gray-800 shadow-md"
                    >
                      <Plus className="w-4 h-4 mr-2" /> Add Tier
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {fields.map((field, index) => {
                    if (field._isDeleted) return null;

                    return (
                      <div
                        key={field.id}
                        className={cn(
                          'group relative border rounded-2xl p-5 transition-all duration-300',
                          field._isNew
                            ? 'border-green-200 bg-green-50/30 hover:border-green-300'
                            : 'border-gray-100 bg-gray-50/30 hover:border-[#3D37F1]/30 hover:bg-white hover:shadow-xl hover:shadow-gray-200'
                        )}
                      >
                        {field._isNew && (
                          <Badge className="absolute -top-2 right-4 bg-green-500 text-white text-xs">
                            New
                          </Badge>
                        )}

                        {!isReadOnly && visibleFields.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveTier(index)}
                            className="absolute top-3 right-3 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}

                        <div className="space-y-4">
                          <FormField
                            control={form.control}
                            name={`ticketTiers.${index}.tierName`}
                            render={({ field: tierField }) => (
                              <FormItem>
                                <FormControl>
                                  <Input
                                    placeholder="Tier Name (e.g. VIP)"
                                    className="font-bold text-lg bg-transparent border-0 border-b border-transparent focus:border-gray-200 rounded-none px-0 h-auto focus-visible:ring-0 placeholder:font-normal placeholder:text-gray-400"
                                    {...tierField}
                                    disabled={isReadOnly}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />

                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name={`ticketTiers.${index}.price`}
                              render={({ field: tierField }) => (
                                <FormItem>
                                  <FormLabel className="text-xs text-gray-500 uppercase font-bold tracking-wider">
                                    Price (IDR)
                                  </FormLabel>
                                  <FormControl>
                                    <div className="relative">
                                      <Input
                                        type="number"
                                        {...tierField}
                                        onChange={e =>
                                          tierField.onChange(
                                            Number(e.target.value)
                                          )
                                        }
                                        disabled={isReadOnly}
                                        className="pl-8 bg-white border-gray-200 shadow-sm"
                                      />
                                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-bold">
                                        Rp
                                      </span>
                                    </div>
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name={`ticketTiers.${index}.maxCapacity`}
                              render={({ field: tierField }) => (
                                <FormItem>
                                  <FormLabel className="text-xs text-gray-500 uppercase font-bold tracking-wider">
                                    Capacity
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      type="number"
                                      {...tierField}
                                      onChange={e =>
                                        tierField.onChange(
                                          Number(e.target.value)
                                        )
                                      }
                                      disabled={isReadOnly}
                                      className="bg-white border-gray-200 shadow-sm"
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                          </div>

                          <FormField
                            control={form.control}
                            name={`ticketTiers.${index}.requiresSeat`}
                            render={({ field: tierField }) => (
                              <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                                <FormControl>
                                  <Checkbox
                                    checked={tierField.value}
                                    onCheckedChange={tierField.onChange}
                                    disabled={isReadOnly}
                                  />
                                </FormControl>
                                <FormLabel className="font-medium text-sm text-gray-600">
                                  Specific Seat Selection
                                </FormLabel>
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-3xl p-6 shadow-2xl shadow-gray-200 border border-gray-100">
                <div className="flex items-center gap-2 mb-4 font-bold text-gray-900">
                  <CalendarIcon className="w-5 h-5 text-[#3D37F1]" />
                  Date & Time
                </div>

                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="startDateTime"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel className="text-xs text-gray-500">
                          Starts
                        </FormLabel>
                        <Popover>
                          <PopoverTrigger asChild disabled={isReadOnly}>
                            <Button
                              variant="outline"
                              className={cn(
                                'w-full justify-start text-left font-normal bg-gray-50 border-gray-100 rounded-xl h-11 hover:bg-gray-100',
                                !field.value && 'text-muted-foreground'
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {field.value ? (
                                format(field.value, 'PPP HH:mm')
                              ) : (
                                <span>Pick date</span>
                              )}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={date => date < new Date()}
                              initialFocus
                            />
                            <div className="p-3 border-t">
                              <Input
                                type="time"
                                defaultValue={
                                  field.value
                                    ? format(field.value, 'HH:mm')
                                    : ''
                                }
                                onChange={e => {
                                  const [h, m] = e.target.value.split(':');
                                  const d = new Date(field.value || new Date());
                                  d.setHours(parseInt(h));
                                  d.setMinutes(parseInt(m));
                                  field.onChange(d);
                                }}
                              />
                            </div>
                          </PopoverContent>
                        </Popover>
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-center">
                    <div className="w-px h-6 bg-gray-200" />
                  </div>

                  <FormField
                    control={form.control}
                    name="endDateTime"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel className="text-xs text-gray-500">
                          Ends
                        </FormLabel>
                        <Popover>
                          <PopoverTrigger asChild disabled={isReadOnly}>
                            <Button
                              variant="outline"
                              className={cn(
                                'w-full justify-start text-left font-normal bg-gray-50 border-gray-100 rounded-xl h-11 hover:bg-gray-100',
                                !field.value && 'text-muted-foreground'
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {field.value ? (
                                format(field.value, 'PPP HH:mm')
                              ) : (
                                <span>Pick date</span>
                              )}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={date => date < new Date()}
                              initialFocus
                            />
                            <div className="p-3 border-t">
                              <Input
                                type="time"
                                defaultValue={
                                  field.value
                                    ? format(field.value, 'HH:mm')
                                    : ''
                                }
                                onChange={e => {
                                  const [h, m] = e.target.value.split(':');
                                  const d = new Date(field.value || new Date());
                                  d.setHours(parseInt(h));
                                  d.setMinutes(parseInt(m));
                                  field.onChange(d);
                                }}
                              />
                            </div>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-2xl shadow-gray-200 border border-gray-100">
                <div className="flex items-center gap-2 mb-4 font-bold text-gray-900">
                  <MapPin className="w-5 h-5 text-[#F5167E]" />
                  Location
                </div>
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="venue"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            placeholder="Venue Name"
                            {...field}
                            disabled={isReadOnly}
                            className="bg-gray-50 border-gray-100 rounded-xl focus:bg-white transition-all"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            placeholder="City"
                            {...field}
                            disabled={isReadOnly}
                            className="bg-gray-50 border-gray-100 rounded-xl focus:bg-white transition-all"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Textarea
                            placeholder="Full Address"
                            {...field}
                            disabled={isReadOnly}
                            className="bg-gray-50 border-gray-100 rounded-xl resize-none min-h-[80px] focus:bg-white transition-all"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-2xl shadow-gray-200 border border-gray-100">
                <div className="flex items-center gap-2 mb-4 font-bold text-gray-900">
                  <LayoutGrid className="w-5 h-5 text-gray-500" />
                  Settings
                </div>
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel className="text-xs text-gray-500">
                            Category
                          </FormLabel>
                          {!isReadOnly && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-6 px-2 text-[#3D37F1] text-xs hover:bg-[#3D37F1]/10"
                              onClick={() => setIsCreateCategoryOpen(true)}
                            >
                              <Plus className="w-3 h-3 mr-1" /> New
                            </Button>
                          )}
                        </div>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          value={field.value}
                          disabled={isReadOnly || isCategoriesLoading}
                        >
                          <FormControl>
                            <SelectTrigger className="bg-gray-50 border-gray-100 rounded-xl">
                              <SelectValue
                                placeholder={
                                  isCategoriesLoading
                                    ? 'Loading...'
                                    : 'Select Category'
                                }
                              />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map(
                              (cat: { id: string; name: string }) => (
                                <SelectItem key={cat.id} value={cat.id}>
                                  {cat.name}
                                </SelectItem>
                              )
                            )}
                            {categories.length === 0 &&
                              !isCategoriesLoading && (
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
                    name="taxRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-gray-500">
                          Tax Rate (%)
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              type="number"
                              {...field}
                              onChange={e =>
                                field.onChange(Number(e.target.value))
                              }
                              disabled={isReadOnly}
                              className="bg-gray-50 border-gray-100 rounded-xl pr-8"
                            />
                            <Percent className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          </div>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {!isView && (
                <div className="bg-[#3D37F1] rounded-3xl p-6 shadow-2xl shadow-purple-500/20 text-white">
                  <h4 className="font-bold text-lg mb-2">
                    {isEdit ? 'Save Changes?' : 'Ready to Publish?'}
                  </h4>
                  <p className="text-white/70 text-sm mb-4">
                    {isEdit
                      ? 'Review your changes before saving.'
                      : 'Make sure all details are correct before publishing.'}
                  </p>
                  <div className="flex gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancel}
                      className="flex-1 bg-transparent text-white border-white/20 hover:bg-white/10 hover:text-white rounded-xl h-11"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="flex-1 bg-white text-[#3D37F1] hover:bg-gray-100 rounded-xl font-bold h-11 shadow-lg"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {isEdit ? 'Saving...' : 'Publishing...'}
                        </>
                      ) : isEdit ? (
                        'Save Changes'
                      ) : (
                        'Publish'
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </form>

      <Dialog
        open={isCreateCategoryOpen}
        onOpenChange={setIsCreateCategoryOpen}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Create New Category</DialogTitle>
            <DialogDescription>
              Add a new category for your events.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateCategory} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="cat-name">Category Name</Label>
              <Input
                id="cat-name"
                placeholder="e.g. Workshop"
                value={newCategoryName}
                onChange={e => setNewCategoryName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-icon">Icon URL (Optional)</Label>
              <Input
                id="cat-icon"
                placeholder="https://..."
                value={newCategoryIcon}
                onChange={e => setNewCategoryIcon(e.target.value)}
              />
              <p className="text-[10px] text-gray-400">
                You can use a hosted image URL for the category icon.
              </p>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateCategoryOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createCategoryMutation.isPending}>
                {createCategoryMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Category'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Form>
  );
}
