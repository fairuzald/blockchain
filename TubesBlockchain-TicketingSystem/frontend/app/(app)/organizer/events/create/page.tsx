/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { EventCard } from '@/components/landing/EventCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { H4, Typography } from '@/components/ui/typography';
import { safeApiCall } from '@/lib/api';
import {
  getApiCategories,
  getApiEventsByEventIdPrepareBlockchain,
  getApiOracleTaxRate,
  postApiCategories,
  postApiEvents,
  putApiEventsByEventIdConfirmBlockchain,
} from '@/sdk/output/sdk.gen';
import type { PostApiEventsData } from '@/sdk/output/types.gen';
import { zodResolver } from '@hookform/resolvers/zod';
import { ethers } from 'ethers';
import { ChevronLeft, ChevronRight, Info, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import * as z from 'zod';
import { CreateCategoryDialog } from './_components/CreateCategoryDialog';
import { ProgressStepper } from './_components/ProgressStepper';
import { Step1EventDetails } from './_components/Step1EventDetails';
import { Step2DateLocation } from './_components/Step2DateLocation';
import { Step3TiersTax } from './_components/Step3TiersTax';
import { Step4Review } from './_components/Step4Review';

declare global {
  interface Window {
    ethereum?: any;
  }
}

const CITIES_TO_REGIONS: Record<string, string> = {
  Jakarta: 'DKI_Jakarta',
  Bandung: 'Jawa_Barat',
  Semarang: 'Jawa_Tengah',
  Surabaya: 'Jawa_Timur',
  Denpasar: 'Bali',
  Medan: 'Sumatera_Utara',
};

const EVENT_MANAGEMENT_ADDRESS =
  process.env.NEXT_PUBLIC_EVENT_MANAGEMENT_ADDRESS ||
  '0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9';

const EVENT_MANAGEMENT_ABI = [
  'function createEvent(string venueHash, uint256 eventStartDate, uint256 eventEndDate, tuple(string name, uint8 tierType, uint256 price, uint256 capacity)[] tierInputs, tuple(uint256 taxRate, string region, uint256 timestamp, bytes signature) oracleData) returns (uint256)',
  'event EventCreated(uint256 indexed eventId, address indexed organizer, uint256 totalCapacity, uint256 tierCount)',
];

const ticketTierSchema = z.object({
  tier_name: z.string().min(1, 'Tier name is required'),
  description: z.string().min(1, 'Description is required'),
  price: z
    .string()
    .min(1, 'Price is required')
    .refine(val => !isNaN(Number(val)), 'Must be a valid number'),
  max_capacity: z.number().min(1, 'Capacity must be at least 1'),
  requiresSeat: z.boolean(),
});
const formSchema = z.object({
  name: z.string().min(1, 'Event name is required'),
  description: z.string().min(1, 'Description is required'),
  category: z.string().min(1, 'Category is required'),
  images: z.array(z.string()),

  startDateTime: z.string().min(1, 'Start date is required'),
  endDateTime: z.string().min(1, 'End date is required'),
  venueName: z.string().min(1, 'Venue name is required'),
  venueCity: z.string().min(1, 'City is required'),
  venueAddress: z.string().min(1, 'Address is required'),
  tiers: z.array(ticketTierSchema).min(1, 'At least one tier is required'),
  taxRate: z.number(),
  termsAccepted: z.boolean().refine(val => val === true, {
    message: 'You must accept the terms conditions',
  }),
});

type FormValues = z.infer<typeof formSchema>;

export default function CreateEventPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>(
    []
  );
  const [loadingTax, setLoadingTax] = useState(false);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryIcon, setNewCategoryIcon] = useState('');
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [isCategoryCreated, setIsCategoryCreated] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      category: '',
      images: [],
      startDateTime: '',
      endDateTime: '',
      venueName: '',
      venueCity: '',
      venueAddress: '',
      tiers: [
        {
          tier_name: 'General Admission',
          description: 'Standard entry ticket',
          price: '0',
          max_capacity: 100,
          requiresSeat: false,
        },
      ],
      taxRate: 0,
      termsAccepted: false,
    },
    mode: 'onChange',
  });

  const { watch, setValue, trigger } = form;
  const city = watch('venueCity');

  useEffect(() => {
    async function fetchCategories() {
      const res = await safeApiCall(getApiCategories(), { silent: true });
      if (res?.categories) {
        setCategories(res.categories);
      }
    }
    fetchCategories();
  }, [isCategoryCreated]);

  useEffect(() => {
    async function fetchTaxRate() {
      if (!city) return;
      const regionId = CITIES_TO_REGIONS[city];
      if (!regionId) {
        setValue('taxRate', 11); // Default fallback
        return;
      }

      setLoadingTax(true);
      try {
        const res = await safeApiCall(
          getApiOracleTaxRate({
            query: { region: regionId },
          }),
          { silent: true }
        );
        if (res?.taxRate) {
          setValue('taxRate', Number(res.taxRate) / 100);
        } else {
          setValue('taxRate', 11);
        }
      } catch (err) {
        setValue('taxRate', 11);
      } finally {
        setLoadingTax(false);
      }
    }
    fetchTaxRate();
  }, [city, setValue]);

  const handleCreateCategory = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!newCategoryName) return;
    setIsCreatingCategory(true);
    try {
      const res = await safeApiCall(
        postApiCategories({
          body: {
            name: newCategoryName,
            iconUrl:
              newCategoryIcon ||
              'https://cdn-icons-png.flaticon.com/512/1179/1179069.png',
          },
        })
      );
      if (res) {
        toast.success('Category created!');
        setCategoryDialogOpen(false);
        setNewCategoryName('');
        setNewCategoryIcon('');
        setIsCategoryCreated(prev => !prev);
      }
    } finally {
      setIsCreatingCategory(false);
    }
  };

  const handleNext = async () => {
    let fieldsToValidate: (keyof FormValues)[] = [];
    if (currentStep === 1) {
      fieldsToValidate = ['name', 'description', 'category', 'images'];
    } else if (currentStep === 2) {
      fieldsToValidate = [
        'startDateTime',
        'endDateTime',
        'venueName',
        'venueCity',
        'venueAddress',
      ];
    } else if (currentStep === 3) {
      fieldsToValidate = ['tiers'];
    }

    const isValid = await trigger(fieldsToValidate);
    if (isValid) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
      window.scrollTo(0, 0);
    }
  };

  const handlePrev = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    window.scrollTo(0, 0);
  };

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true);
    try {
      const createPayload: PostApiEventsData['body'] = {
        name: data.name,
        description: data.description,
        venue: data.venueName,
        city: data.venueCity,
        categoryId: data.category,
        eventStartDateTime: new Date(data.startDateTime).toISOString(),
        eventEndDateTime: new Date(data.endDateTime).toISOString(),
        taxRate: String(Math.round(data.taxRate * 100)), // basis points
        tiers: data.tiers.map(tier => ({
          tierName: tier.tier_name,
          description: tier.description,
          price: tier.price,
          maxCapacity: tier.max_capacity,
          requiresSeat: tier.requiresSeat,
        })),
      };

      const eventRes = await safeApiCall(
        postApiEvents({ body: createPayload })
      );

      if (!eventRes?.eventId) {
        throw new Error('Failed to create draft event');
      }

      const eventId = eventRes.eventId;

      const prepRes = await safeApiCall(
        getApiEventsByEventIdPrepareBlockchain({
          path: { eventId },
        })
      );

      if (!prepRes) {
        throw new Error('Failed to prepare blockchain data');
      }

      const {
        venueHash,
        eventStartTimestamp,
        eventEndTimestamp,
        tiers,
        oracleData,
      } = prepRes;

      if (!window.ethereum) {
        throw new Error('No crypto wallet found. Please install MetaMask.');
      }

      const tierInputs = tiers.map((tier: any) => ({
        name: tier.name,
        tierType: tier.tierType === 'SEATED' ? 1 : 0,
        price: tier.price,
        capacity: tier.capacity,
      }));

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(
        EVENT_MANAGEMENT_ADDRESS,
        EVENT_MANAGEMENT_ABI,
        signer
      );

      const tx = await contract.createEvent(
        venueHash,
        eventStartTimestamp,
        eventEndTimestamp,
        tierInputs,
        oracleData
      );

      toast.info('Transaction submitted. Waiting for confirmation...');
      const receipt = await tx.wait();

      if (receipt.status !== 1) {
        throw new Error('Transaction failed on-chain');
      }

      const eventCreatedLog = receipt.logs.find((log: any) => {
        try {
          const parsed = contract.interface.parseLog(log);
          return parsed?.name === 'EventCreated';
        } catch {
          return false;
        }
      });

      if (!eventCreatedLog) {
        throw new Error('EventCreated log not found in transaction receipt');
      }

      const parsedLog = contract.interface.parseLog(eventCreatedLog);
      const blockchainEventId = parsedLog?.args[0];

      await safeApiCall(
        putApiEventsByEventIdConfirmBlockchain({
          path: { eventId },
          body: {
            blockchainEventId: Number(blockchainEventId),
            txHash: receipt.hash,
          },
        })
      );

      toast.success('Event successfully created & published on-chain!');
      router.push(`/organizer/events/${eventId}`);
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { number: 1, title: 'Event Details', description: 'Name, Category, Image' },
    { number: 2, title: 'Date & Location', description: 'When and Where' },
    { number: 3, title: 'Tickets & Tax', description: 'Pricing and Tiers' },
    { number: 4, title: 'Review', description: 'Final check' },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20">
      <div className="bg-white border-b sticky top-0 z-30 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
              className="hover:bg-gray-100 rounded-full"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <Typography weight="bold" className="text-gray-900">
              Create New Event
            </Typography>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              onClick={() => router.push('/organizer/dashboard')}
            >
              Save Draft
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <ProgressStepper steps={steps} currentStep={currentStep} />

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <Card className="border-none shadow-xl shadow-gray-200/50 bg-white rounded-3xl overflow-hidden">
                  <CardContent className="p-6 md:p-8">
                    {currentStep === 1 && (
                      <Step1EventDetails
                        form={form}
                        categories={categories}
                        onAddCategory={() => setCategoryDialogOpen(true)}
                      />
                    )}
                    {currentStep === 2 && <Step2DateLocation form={form} />}
                    {currentStep === 3 && (
                      <Step3TiersTax form={form} loadingTax={loadingTax} />
                    )}
                    {currentStep === 4 && <Step4Review form={form} />}
                  </CardContent>
                </Card>

                <div className="flex items-center justify-between pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrev}
                    disabled={currentStep === 1 || isSubmitting}
                    className="h-12 px-6 rounded-xl border-gray-200 hover:bg-gray-50 hover:text-gray-900"
                  >
                    Back
                  </Button>

                  {currentStep < totalSteps ? (
                    <Button
                      type="button"
                      onClick={handleNext}
                      className="h-12 px-8 rounded-xl bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-200 font-semibold"
                    >
                      Continue <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      disabled={isSubmitting || !form.watch('termsAccepted')}
                      className="h-12 px-8 rounded-xl bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-200 font-bold"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Publishing...
                        </>
                      ) : (
                        'Publish Event'
                      )}
                    </Button>
                  )}
                </div>
              </form>
            </Form>
          </div>

          <div className="hidden lg:block lg:col-span-4 space-y-6">
            <div className="sticky top-24 space-y-6">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <H4 className="text-sm font-bold text-blue-900 mb-1">
                      Start Small
                    </H4>
                    <Typography
                      level="xs"
                      className="text-blue-700 leading-relaxed"
                    >
                      You can save your event as a draft at any time and come
                      back later to finish it. Only published events are visible
                      to the public.
                    </Typography>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <H4 className="text-sm font-bold text-gray-500 uppercase tracking-wider">
                  Live Preview
                </H4>
                <div className="transform scale-90 origin-top-left -mr-[10%]">
                  <EventCard
                    isDisabled
                    id="preview"
                    name={watch('name') || 'Your Event Title'}
                    description={
                      watch('description') ||
                      'Event description will appear here'
                    }
                    startDate={
                      watch('startDateTime')
                        ? new Date(watch('startDateTime'))
                        : new Date()
                    }
                    endDate={
                      watch('endDateTime')
                        ? new Date(watch('endDateTime'))
                        : new Date()
                    }
                    venue={watch('venueName') || 'Venue Name'}
                    city={watch('venueCity') || 'City'}
                    imageUrl={
                      (watch('images') && watch('images')[0]) ||
                      'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?q=80&w=1000'
                    }
                    price={
                      watch('tiers')?.[0]?.price
                        ? `${watch('tiers')[0].price} ETH`
                        : '0 ETH'
                    }
                    organizer={{
                      name: 'You',
                      avatarUrl: '',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CreateCategoryDialog
        open={categoryDialogOpen}
        onOpenChange={setCategoryDialogOpen}
        newCategoryName={newCategoryName}
        setNewCategoryName={setNewCategoryName}
        newCategoryIcon={newCategoryIcon}
        setNewCategoryIcon={setNewCategoryIcon}
        handleCreateCategory={handleCreateCategory}
        isCreatingCategory={isCreatingCategory}
      />
    </div>
  );
}
