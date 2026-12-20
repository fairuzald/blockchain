'use client';

import { EventCard } from '@/components/landing/EventCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
import { H1, H3, H4, P, Typography } from '@/components/ui/typography';
import { format } from 'date-fns';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Info,
  MapPin,
  Plus,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';

// ============================================================================
// MOCK DATA & UTILS
// ============================================================================

const CATEGORIES = [
  'Concerts',
  'Sports',
  'Theater',
  'Comedy',
  'Technology',
  'Workshop',
  'Conference',
];

const LOCATIONS = [
  { id: 'jkt', name: 'Jakarta, Indonesia', taxRate: 0.11 },
  { id: 'bali', name: 'Bali, Indonesia', taxRate: 0.1 },
  { id: 'sg', name: 'Singapore', taxRate: 0.08 },
  { id: 'kl', name: 'Kuala Lumpur, Malaysia', taxRate: 0.06 },
];

const ORACLE_MOCK_DELAY = 1500;

// ============================================================================
// TYPES
// ============================================================================

type TicketTier = {
  id: string; // for key
  tier_name: string;
  description: string;
  price: number;
  max_capacity: number;
  requires_seat: boolean;
};

type FormData = {
  // Step 1: Event Details
  name: string;
  description: string;
  category: string;
  images: string[];

  // Step 2: Date & Location
  startDateTime: string;
  endDateTime: string;
  venueName: string;
  venueCity: string;
  venueAddress: string;

  // Step 3: Tiers & Tax
  tiers: TicketTier[];
  taxLocationId: string;
  taxRate: number;

  // Step 4
  termsAccepted: boolean;
};

const INITIAL_TIER: TicketTier = {
  id: 'default-tier',
  tier_name: 'General Admission',
  description: 'Standard entry ticket',
  price: 0,
  max_capacity: 100,
  requires_seat: false,
};

const INITIAL_DATA: FormData = {
  name: '',
  description: '',
  category: '',
  images: [],
  startDateTime: '',
  endDateTime: '',
  venueName: '',
  venueCity: '',
  venueAddress: '',
  tiers: [{ ...INITIAL_TIER }],
  taxLocationId: '',
  taxRate: 0,
  termsAccepted: false,
};

// ============================================================================
// COMPONENTS
// ============================================================================

export default function CreateEventPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(INITIAL_DATA);
  const [oracleStatus, setOracleStatus] = useState<
    'idle' | 'fetching' | 'success' | 'error'
  >('idle');

  // Helper to update root fields
  const updateField = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Helper to manage tiers
  const addTier = () => {
    setFormData(prev => ({
      ...prev,
      tiers: [
        ...prev.tiers,
        { ...INITIAL_TIER, id: Math.random().toString(36).substr(2, 9) },
      ],
    }));
  };

  const removeTier = (index: number) => {
    setFormData(prev => ({
      ...prev,
      tiers: prev.tiers.filter((_, i) => i !== index),
    }));
  };

  const updateTier = (index: number, field: keyof TicketTier, value: any) => {
    setFormData(prev => {
      const newTiers = [...prev.tiers];
      newTiers[index] = { ...newTiers[index], [field]: value };
      return { ...prev, tiers: newTiers };
    });
  };

  // Simulate Oracle
  useEffect(() => {
    if (formData.taxLocationId && step === 3) {
      setOracleStatus('fetching');

      const location = LOCATIONS.find(l => l.id === formData.taxLocationId);

      setTimeout(() => {
        if (location) {
          updateField('taxRate', location.taxRate);
          setOracleStatus('success');
        } else {
          setOracleStatus('error');
        }
      }, ORACLE_MOCK_DELAY);
    }
  }, [formData.taxLocationId, step]);

  // Validation
  const isStep1Valid =
    formData.name && formData.description && formData.category;
  const isStep2Valid =
    formData.startDateTime &&
    formData.endDateTime &&
    formData.venueName &&
    formData.venueCity;
  const isStep3Valid =
    formData.tiers.length > 0 &&
    formData.tiers.every(t => t.tier_name && t.max_capacity > 0);
  const isStep4Valid = formData.termsAccepted;

  // File Upload Handler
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
              setFormData(prev => ({
                ...prev,
                images: [...prev.images, event.target!.result as string],
              }));
            }
          };
          reader.readAsDataURL(file);
        });
      }
    };

    input.click();
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleNext = () => {
    if (step === 1 && isStep1Valid) setStep(2);
    if (step === 2 && isStep2Valid) setStep(3);
    if (step === 3 && isStep3Valid) setStep(4);
    window.scrollTo(0, 0); // Scroll to top on step change
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
    window.scrollTo(0, 0);
  };

  return (
    <div className="bg-gray-50/50 font-sans relative pb-20">
      {/* Decorative Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-purple-200/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[20%] right-[-10%] w-[500px] h-[500px] bg-blue-200/20 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 container mx-auto px-4 md:px-16 py-10 max-w-7xl">
        {/* Header */}
        <div className="mb-10 text-center md:text-left">
          <Typography
            level="sm"
            className="text-[#3D37F1] font-bold uppercase tracking-wider mb-2"
          >
            Organizer Dashboard
          </Typography>
          <H1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Create New Event
          </H1>
          <Typography level="base" className="text-gray-500 mt-2 max-w-2xl">
            Launch your event on the blockchain. Manage multi-tier ticketing,
            galleries, and automated tax compliance.
          </Typography>
        </div>

        {/* Progress Stepper */}
        <div className="mb-12">
          <div className="flex justify-between items-center relative gap-4">
            {/* Progress Bar Background */}
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-200 rounded-full z-0" />

            {/* Active Progress Bar */}
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-[#3D37F1] rounded-full z-0 transition-all duration-500"
              style={{ width: `${((step - 1) / 3) * 100}%` }}
            />

            {[1, 2, 3, 4].map(s => (
              <div
                key={s}
                className="relative z-10 flex flex-col items-center group cursor-default"
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-4 transition-all duration-300 ${
                    step >= s
                      ? 'bg-[#3D37F1] border-purple-100 text-white shadow-lg shadow-purple-500/30 scale-110'
                      : 'bg-white border-gray-200 text-gray-400'
                  }`}
                >
                  {step > s ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <span className="font-bold">{s}</span>
                  )}
                </div>
                <span
                  className={`absolute top-12 text-xs font-bold whitespace-nowrap transition-colors duration-300 ${
                    step >= s ? 'text-[#3D37F1]' : 'text-gray-400'
                  }`}
                >
                  {s === 1
                    ? 'Details'
                    : s === 2
                    ? 'Date & Venue'
                    : s === 3
                    ? 'Tiers & Tax'
                    : 'Review'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Main Form Area */}
          <div className="xl:col-span-2">
            <Card className="border-none shadow-xl shadow-gray-200/50 bg-white/90 backdrop-blur-xl">
              <CardContent className="p-8">
                {/* STEP 1: EVENT DETAILS */}
                {step === 1 && (
                  <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-purple-50 rounded-lg text-[#3D37F1]">
                        <Ticket className="w-6 h-6" />
                      </div>
                      <H3 className="text-xl font-bold text-gray-900">
                        Event Details
                      </H3>
                    </div>

                    <div className="space-y-3">
                      <Label className="text-gray-700">
                        Event Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        placeholder="e.g. Taylor Swift: The Eras Tour"
                        className="bg-gray-50 border-gray-200 h-12 text-lg"
                        value={formData.name}
                        onChange={e => updateField('name', e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <Label className="text-gray-700">
                          Category <span className="text-red-500">*</span>
                        </Label>
                        <Select
                          value={formData.category}
                          onValueChange={val => updateField('category', val)}
                        >
                          <SelectTrigger className="bg-gray-50 border-gray-200 h-12">
                            <SelectValue placeholder="Select Category" />
                          </SelectTrigger>
                          <SelectContent>
                            {CATEGORIES.map(cat => (
                              <SelectItem key={cat} value={cat}>
                                {cat}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label className="text-gray-700">
                        Description <span className="text-red-500">*</span>
                      </Label>
                      <Textarea
                        placeholder="Describe your event..."
                        className="bg-gray-50 border-gray-200 min-h-[150px]"
                        value={formData.description}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                          updateField('description', e.target.value)
                        }
                      />
                    </div>

                    <div className="space-y-3">
                      <Label className="text-gray-700">
                        Event Images (Gallery)
                      </Label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {formData.images.map((img, idx) => (
                          <div
                            key={idx}
                            className="relative aspect-square rounded-xl overflow-hidden group"
                          >
                            <Image
                              src={img}
                              alt="Event"
                              fill
                              className="object-cover"
                            />
                            <button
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
                )}

                {/* STEP 2: DATE & VENUE */}
                {step === 2 && (
                  <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                        <MapPin className="w-6 h-6" />
                      </div>
                      <H3 className="text-xl font-bold text-gray-900">
                        Date & Location
                      </H3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <Label className="text-gray-700">
                          Start Date & Time
                        </Label>
                        <Input
                          type="datetime-local"
                          className="bg-gray-50 border-gray-200 h-12"
                          value={formData.startDateTime}
                          onChange={e =>
                            updateField('startDateTime', e.target.value)
                          }
                        />
                      </div>
                      <div className="space-y-3">
                        <Label className="text-gray-700">End Date & Time</Label>
                        <Input
                          type="datetime-local"
                          className="bg-gray-50 border-gray-200 h-12"
                          value={formData.endDateTime}
                          onChange={e =>
                            updateField('endDateTime', e.target.value)
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label className="text-gray-700">Venue Name</Label>
                      <Input
                        placeholder="e.g. Gelora Bung Karno"
                        className="bg-gray-50 border-gray-200 h-12"
                        value={formData.venueName}
                        onChange={e => updateField('venueName', e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <Label className="text-gray-700">City</Label>
                        <Input
                          placeholder="e.g. Jakarta"
                          className="bg-gray-50 border-gray-200 h-12"
                          value={formData.venueCity}
                          onChange={e =>
                            updateField('venueCity', e.target.value)
                          }
                        />
                      </div>
                      <div className="space-y-3">
                        <Label className="text-gray-700">Address Details</Label>
                        <Input
                          placeholder="Full street address"
                          className="bg-gray-50 border-gray-200 h-12"
                          value={formData.venueAddress}
                          onChange={e =>
                            updateField('venueAddress', e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 3: TIERS & TAX */}
                {step === 3 && (
                  <div className="space-y-8 animate-in slide-in-from-right-4 fade-in duration-300">
                    {/* Ticket Tiers Section */}
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-50 rounded-lg text-green-600">
                            <Ticket className="w-6 h-6" />
                          </div>
                          <H3 className="text-xl font-bold text-gray-900">
                            Ticket Tiers
                          </H3>
                        </div>
                        <Button
                          onClick={addTier}
                          variant="outline"
                          size="sm"
                          className="border-purple-200 text-purple-700 hover:bg-purple-50"
                        >
                          <Plus className="w-4 h-4 mr-2" /> Add Tier
                        </Button>
                      </div>

                      <div className="space-y-4">
                        {formData.tiers.map((tier, idx) => (
                          <div
                            key={tier.id}
                            className="relative bg-gray-50 rounded-xl p-6 border border-gray-200 group"
                          >
                            {formData.tiers.length > 1 && (
                              <button
                                onClick={() => removeTier(idx)}
                                className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
                              >
                                <X className="w-5 h-5" />
                              </button>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                              <div>
                                <Label className="text-xs text-gray-500 mb-1.5 block">
                                  Tier Name
                                </Label>
                                <Input
                                  value={tier.tier_name}
                                  onChange={e =>
                                    updateTier(idx, 'tier_name', e.target.value)
                                  }
                                  placeholder="e.g. VIP, Standing"
                                  className="bg-white border-gray-200"
                                />
                              </div>
                              <div>
                                <Label className="text-xs text-gray-500 mb-1.5 block">
                                  Price (IDR)
                                </Label>
                                <div className="relative">
                                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                                    Rp
                                  </span>
                                  <Input
                                    type="number"
                                    value={tier.price}
                                    onChange={e =>
                                      updateTier(
                                        idx,
                                        'price',
                                        parseInt(e.target.value) || 0
                                      )
                                    }
                                    className="bg-white border-gray-200 pl-8"
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div>
                                <Label className="text-xs text-gray-500 mb-1.5 block">
                                  Allocation (Capacity)
                                </Label>
                                <Input
                                  type="number"
                                  value={tier.max_capacity}
                                  onChange={e =>
                                    updateTier(
                                      idx,
                                      'max_capacity',
                                      parseInt(e.target.value) || 0
                                    )
                                  }
                                  className="bg-white border-gray-200"
                                />
                              </div>
                              <div className="md:col-span-2 flex items-center pt-6">
                                <Checkbox
                                  id={`seat-${tier.id}`}
                                  checked={tier.requires_seat}
                                  onCheckedChange={c =>
                                    updateTier(idx, 'requires_seat', c === true)
                                  }
                                  className="mr-2"
                                />
                                <label
                                  htmlFor={`seat-${tier.id}`}
                                  className="text-sm text-gray-700 cursor-pointer select-none"
                                >
                                  This tier requires seat selection
                                </label>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Tax Section */}
                    <div className="pt-6 border-t border-gray-100">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
                          <DollarSign className="w-6 h-6" />
                        </div>
                        <H3 className="text-xl font-bold text-gray-900">
                          Tax Regulation
                        </H3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <Label className="text-gray-700">
                            Tax Jurisdiction (Oracle)
                          </Label>
                          <Select
                            value={formData.taxLocationId}
                            onValueChange={val =>
                              updateField('taxLocationId', val)
                            }
                          >
                            <SelectTrigger className="bg-gray-50 border-gray-200 h-12">
                              <SelectValue placeholder="Select Region for Tax Calculation" />
                            </SelectTrigger>
                            <SelectContent>
                              {LOCATIONS.map(loc => (
                                <SelectItem key={loc.id} value={loc.id}>
                                  {loc.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Oracle Status */}
                        <div
                          className={`rounded-xl border p-4 flex items-center justify-between ${
                            oracleStatus === 'success'
                              ? 'bg-green-50 border-green-200'
                              : 'bg-gray-50 border-gray-200'
                          }`}
                        >
                          <div>
                            <span className="block text-xs font-bold text-gray-500 mb-1">
                              EFFECTIVE TAX RATE
                            </span>
                            {oracleStatus === 'success' ? (
                              <span className="text-2xl font-bold text-green-700 animate-in fade-in">
                                {(formData.taxRate * 100).toFixed(0)}%
                              </span>
                            ) : (
                              <span className="text-lg text-gray-400">--%</span>
                            )}
                          </div>
                          {oracleStatus === 'fetching' && (
                            <div className="w-6 h-6 border-2 border-[#3D37F1] border-t-transparent rounded-full animate-spin" />
                          )}
                          {oracleStatus === 'success' && (
                            <div className="px-3 py-1 bg-green-200 text-green-800 text-xs font-bold rounded-full">
                              VERIFIED
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 4: REVIEW */}
                {step === 4 && (
                  <div className="space-y-8 animate-in slide-in-from-right-4 fade-in duration-300">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Check className="w-8 h-8 text-green-600" />
                      </div>
                      <H3 className="text-2xl font-bold text-gray-900">
                        Ready to Mint?
                      </H3>
                      <P className="text-gray-500 max-w-lg mx-auto">
                        Double check your event details. Once minted, critical
                        data like total supply and pricing cannot be easily
                        changed.
                      </P>
                    </div>

                    <div className="bg-gray-50 rounded-2xl p-8 border border-gray-200">
                      <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                        <div>
                          <dt className="text-xs font-bold text-gray-500 uppercase">
                            Event Name
                          </dt>
                          <dd className="text-lg font-bold text-gray-900 mt-1">
                            {formData.name}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-bold text-gray-500 uppercase">
                            Venue
                          </dt>
                          <dd className="text-lg font-medium text-gray-900 mt-1">
                            {formData.venueName}, {formData.venueCity}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-bold text-gray-500 uppercase">
                            Date
                          </dt>
                          <dd className="text-base text-gray-900 mt-1">
                            {formData.startDateTime
                              ? format(
                                  new Date(formData.startDateTime),
                                  'PPP p'
                                )
                              : '-'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-bold text-gray-500 uppercase">
                            Total Capacity
                          </dt>
                          <dd className="text-base text-gray-900 mt-1">
                            {formData.tiers
                              .reduce((acc, t) => acc + t.max_capacity, 0)
                              .toLocaleString()}{' '}
                            Tickets
                          </dd>
                        </div>
                        <div className="md:col-span-2">
                          <dt className="text-xs font-bold text-gray-500 uppercase mb-2">
                            Ticket Tiers
                          </dt>
                          <div className="space-y-2">
                            {formData.tiers.map(t => (
                              <div
                                key={t.id}
                                className="flex justify-between bg-white p-3 rounded-lg border border-gray-100"
                              >
                                <span className="font-medium text-gray-700">
                                  {t.tier_name}
                                </span>
                                <span className="font-bold text-[#3D37F1]">
                                  Rp {t.price.toLocaleString()}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </dl>
                    </div>

                    <div className="flex items-start gap-3 p-4 bg-[#3D37F1]/5 rounded-xl border border-[#3D37F1]/20">
                      <Checkbox
                        id="terms"
                        checked={formData.termsAccepted}
                        onCheckedChange={c =>
                          updateField('termsAccepted', c === true)
                        }
                        className="mt-1"
                      />
                      <div className="grid gap-1.5 leading-none">
                        <label
                          htmlFor="terms"
                          className="text-sm font-medium leading-none text-[#3D37F1]"
                        >
                          I accept the terms and conditions
                        </label>
                        <p className="text-xs text-gray-500">
                          By publishing, you agree to the smart contract
                          deployment fees and gas costs.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Navigation */}
            <div className="flex justify-between items-center mt-8 px-2">
              <Button
                variant="ghost"
                onClick={handleBack}
                disabled={step === 1}
                className={`${
                  step === 1 ? 'opacity-0 pointer-events-none' : ''
                } text-gray-500 hover:text-gray-900`}
              >
                <ChevronLeft className="w-4 h-4 mr-2" /> Back
              </Button>
              <Button
                onClick={step === 4 ? () => {} : handleNext}
                disabled={
                  (step === 1 && !isStep1Valid) ||
                  (step === 2 && !isStep2Valid) ||
                  (step === 3 && !isStep3Valid) ||
                  (step === 4 && !isStep4Valid)
                }
                className={`px-8 h-12 rounded-xl font-bold transition-all ${
                  step === 4
                    ? 'bg-[#F5167E] hover:bg-[#D10F68] text-white shadow-lg shadow-[#F5167E]/30'
                    : 'bg-[#3D37F1] hover:bg-[#322DC2] text-white shadow-lg shadow-[#3D37F1]/30'
                }`}
              >
                {step === 4 ? 'Mint Event' : 'Continue'}
                {step !== 4 && <ChevronRight className="w-4 h-4 ml-2" />}
              </Button>
            </div>
          </div>

          {/* Right Column: Live Preview */}
          <div className="hidden xl:block xl:col-span-1">
            <div className="sticky top-32">
              <H4 className="text-xl font-bold text-gray-900 mb-6">
                Live Preview
              </H4>
              <div>
                <EventCard
                  id={0} // Dummy ID
                  name={formData.name || 'Event Title'}
                  description={
                    formData.description ||
                    'Event description will appear here...'
                  }
                  startDate={
                    formData.startDateTime
                      ? new Date(formData.startDateTime)
                      : new Date()
                  }
                  endDate={
                    formData.endDateTime
                      ? new Date(formData.endDateTime)
                      : new Date()
                  }
                  venue={formData.venueName || 'Venue Name'}
                  city={formData.venueCity || 'City'}
                  imageUrl={
                    formData.images[0] ||
                    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=800&q=80'
                  }
                  price={
                    formData.tiers.length > 0 && formData.tiers[0].price > 0
                      ? `Rp ${formData.tiers[0].price.toLocaleString()}`
                      : 'Free'
                  }
                  organizer={{
                    name: 'My Organization',
                    avatarUrl: 'https://github.com/shadcn.png',
                  }}
                />
              </div>
              <div className="mt-8 p-4 bg-blue-50 rounded-xl border border-blue-100">
                <div className="flex items-center gap-2 text-blue-800 font-bold text-sm mb-2">
                  <Info className="w-4 h-4" /> Pro Tip
                </div>
                <p className="text-xs text-blue-600 leading-relaxed">
                  Adding multiple ticket tiers helps you capture different
                  audience segments. Ensure your total capacity matches the
                  venue limits.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
