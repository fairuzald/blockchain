'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { H1, H3, P, Typography } from '@/components/ui/typography';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  Camera,
  ChevronRight,
  Copy,
  Edit,
  Globe,
  LayoutDashboard,
  Lock,
  LogOut,
  Phone,
  Scan,
  Sparkles,
  Ticket,
  Wallet,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import * as z from 'zod';

// ============================================================================
// SCHEMA
// ============================================================================

const profileSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  displayName: z.string().min(2, 'Display name must be at least 2 characters'),
  phone: z.string().optional(),
  ensName: z.string().optional(),
  walletAddress: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  initialData?: ProfileFormValues & { role?: string; avatar?: string };
  isEditing?: boolean;
}

export function ProfileForm({
  initialData,
  isEditing = false,
}: ProfileFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: initialData || {
      fullName: '',
      displayName: '',
      phone: '',
      ensName: '',
      walletAddress: '',
    },
  });

  const onSubmit = async (data: ProfileFormValues) => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast.success('Profile updated successfully');
    setLoading(false);
    if (isEditing) router.push('/profile');
  };

  const role = initialData?.role || 'User';

  return (
    <div className={isEditing ? 'max-w-2xl mx-auto' : 'max-w-5xl mx-auto'}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div
          className={`grid grid-cols-1 ${
            !isEditing ? 'md:grid-cols-3' : ''
          } gap-8`}
        >
          {/* MAIN CONTENT COLUMN */}
          <div className={`${!isEditing ? 'md:col-span-2' : ''} space-y-6`}>
            {/* 1. IDENTITY & BASIC INFO */}
            <div className="relative group overflow-hidden rounded-[2.5rem] bg-white border border-gray-100 shadow-xl shadow-slate-200/50">
              {/* Gradient Mesh Background */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#3D37F1]/5 via-[#F5167E]/5 to-transparent opacity-100" />
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-[#3D37F1]/10 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

              <div className="relative p-8 flex flex-col sm:flex-row gap-8 items-start z-10">
                <div className="relative shrink-0">
                  <div className="p-1 rounded-[1.8rem] bg-gradient-to-br from-white to-gray-50 shadow-2xl">
                    <Avatar className="w-28 h-28 rounded-[1.5rem] object-cover">
                      <AvatarImage
                        src={initialData?.avatar}
                        className="object-cover"
                      />
                      <AvatarFallback className="rounded-[1.5rem] text-3xl font-black bg-slate-900 text-white">
                        {initialData?.fullName?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  {isEditing && (
                    <div className="absolute bottom-0 -right-2 bg-slate-900 text-white p-2.5 rounded-xl shadow-lg cursor-pointer hover:bg-[#3D37F1] border-[3px] border-white transition-all hover:scale-110">
                      <Camera className="w-4 h-4" />
                    </div>
                  )}
                  {!isEditing && (
                    <div
                      className="absolute -top-2 -left-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white p-1.5 rounded-full shadow-lg border-2 border-white"
                      title="Premium Member"
                    >
                      <Sparkles className="w-3.5 h-3.5 fill-white" />
                    </div>
                  )}
                </div>

                <div className="flex-1 w-full space-y-3 pt-2">
                  {isEditing ? (
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <Label className="pl-1">
                          <Typography level="xs" weight="bold" color="muted" className="uppercase tracking-widest">Full Name</Typography>
                        </Label>
                        <Input
                          {...form.register('fullName')}
                          className="h-12 font-bold text-slate-900 text-lg bg-white/50 border-slate-200 focus:border-[#3D37F1] rounded-2xl"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="pl-1">
                          <Typography level="xs" weight="bold" color="muted" className="uppercase tracking-widest">Display Name</Typography>
                        </Label>
                        <Input
                          {...form.register('displayName')}
                          className="h-11 font-medium bg-white/50 border-slate-200 rounded-xl"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex flex-wrap items-center gap-3 mb-1">
                        <H1 color="primary">
                          {initialData?.fullName}
                        </H1>
                        <Badge className="bg-slate-900 text-white font-bold border-0 px-2.5 py-0.5 shadow-lg shadow-slate-900/20">
                          {role}
                        </Badge>
                      </div>
                      <P weight="bold" color="muted" className="flex items-center gap-2">
                        <Typography className="text-[#3D37F1]">@</Typography>
                        {initialData?.displayName}
                      </P>
                    </div>
                  )}

                  {!isEditing && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      <Link href="/profile/edit">
                        <Button
                          variant="outline"
                          className="h-10 px-5 rounded-xl font-bold border-gray-200 text-slate-700 bg-white/60 hover:bg-white hover:text-[#3D37F1] hover:border-[#3D37F1] transition-all backdrop-blur-sm"
                        >
                          <Edit className="w-3.5 h-3.5 mr-2" /> Edit Details
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 2. CONTACT & WALLET DETAILS */}
            <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-xl shadow-slate-200/40 space-y-8 relative overflow-hidden">
              {/* Decorative Blob */}
              <div className="absolute top-0 left-0 w-32 h-32 bg-blue-50 rounded-br-[4rem] -z-10 opacity-50" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5" />
                    <Typography level="xs" weight="bold" color="muted" className="uppercase tracking-widest">Phone Number</Typography>
                  </Label>
                  {isEditing ? (
                    <Input
                      {...form.register('phone')}
                      className="h-12 bg-gray-50 border-gray-200 rounded-xl font-medium"
                    />
                  ) : (
                    <div className="bg-gray-50/50 px-4 py-3 rounded-2xl border border-transparent hover:border-gray-200 transition-colors">
                      <Typography level="lg" weight="bold" color="primary">
                        {initialData?.phone || '-'}
                      </Typography>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5" />
                    <Typography level="xs" weight="bold" color="muted" className="uppercase tracking-widest">ENS Name</Typography>
                  </Label>
                  {isEditing ? (
                    <Input
                      {...form.register('ensName')}
                      className="h-12 bg-gray-50 border-gray-200 rounded-xl font-medium"
                    />
                  ) : (
                    <div className="bg-gray-50/50 px-4 py-3 rounded-2xl border border-transparent hover:border-gray-200 transition-colors">
                      <Typography level="lg" weight="bold" color="primary">
                        {initialData?.ensName || '-'}
                      </Typography>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-1 shadow-lg">
                <div className="bg-slate-900 rounded-xl p-5 relative overflow-hidden">
                  {/* Inner Shine */}
                  <div className="absolute top-0 right-0 w-64 h-64 bg-[#3D37F1] opacity-10 blur-[80px]" />

                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <Label className="flex items-center gap-2">
                      <Wallet className="w-3.5 h-3.5" />
                      <Typography level="xs" weight="bold" className="text-white/50 uppercase tracking-widest">Connected Wallet</Typography>
                    </Label>
                    <div className="flex items-center gap-1.5 bg-green-500/20 px-2 py-0.5 rounded border border-green-500/20">
                      <Zap className="w-3 h-3 fill-current text-green-400" />
                      <Typography level="xs" weight="bold" className="text-green-400">ACTIVE</Typography>
                    </div>
                  </div>

                  <div className="relative z-10">
                    {isEditing ? (
                      <div className="relative">
                        <Input
                          value={initialData?.walletAddress}
                          readOnly
                          className="h-12 pl-11 bg-white/5 border-white/10 rounded-xl font-mono text-sm text-white/70 cursor-not-allowed focus:ring-0 placeholder:text-white/20"
                        />
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <div className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 font-mono text-sm text-white/90 truncate shadow-inner hover:bg-white/10 transition-colors">
                          {initialData?.walletAddress}
                        </div>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="rounded-xl shrink-0 h-12 w-12 text-white/50 hover:text-white hover:bg-white/10"
                        >
                          <Copy className="w-5 h-5" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {isEditing && (
              <div className="flex gap-4 pt-4 sticky bottom-6 z-20">
                <Button
                  type="button"
                  variant="ghost"
                  className="flex-1 h-14 rounded-2xl font-bold text-slate-500 hover:bg-white hover:text-slate-900 border border-transparent hover:border-gray-200 transition-all"
                  onClick={() => router.back()}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="flex-[2] h-14 rounded-2xl bg-slate-900 hover:bg-[#3D37F1] text-white font-bold text-lg shadow-2xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-[1.02] transition-all"
                >
                  Save Changes
                </Button>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: QUICK ACTIONS (Only in View Mode) */}
          {!isEditing && (
            <div className="space-y-6">
              <div className="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-xl shadow-slate-200/30 sticky top-32">
                <H3 className="uppercase tracking-widest mb-6 px-2">
                  Quick Actions
                </H3>
                <div className="space-y-4">
                  {role === 'Organizer' && (
                    <Link
                      href="/organizer/dashboard"
                      className="block group relative"
                    >
                      <div className="absolute inset-0 bg-[#3D37F1] rounded-2xl blur opacity-0 group-hover:opacity-40 transition-opacity duration-500" />
                      <div className="relative bg-slate-50 group-hover:bg-slate-900 border border-gray-100 group-hover:border-slate-900 p-5 rounded-2xl transition-all duration-300 group-hover:-translate-y-1">
                        <div className="flex items-center justify-between mb-3">
                          <div className="p-2.5 bg-white rounded-xl shadow-sm group-hover:bg-white/10 group-hover:text-white transition-colors">
                            <LayoutDashboard className="w-5 h-5 text-slate-900" />
                          </div>
                          <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-white/50" />
                        </div>
                        <p className="font-bold text-slate-900 group-hover:text-white text-lg">
                          Organizer Dashboard
                        </p>
                        <p className="text-xs font-medium text-gray-500 group-hover:text-white/60 mt-1">
                          Manage events & analytics
                        </p>
                      </div>
                    </Link>
                  )}
                  {role === 'Venue Staff' && (
                    <Link href="/venue/events" className="block group relative">
                      <div className="absolute inset-0 bg-[#F5167E] rounded-2xl blur opacity-0 group-hover:opacity-40 transition-opacity duration-500" />
                      <div className="relative bg-slate-50 group-hover:bg-[#F5167E] border border-gray-100 group-hover:border-[#F5167E] p-5 rounded-2xl transition-all duration-300 group-hover:-translate-y-1">
                        <div className="flex items-center justify-between mb-3">
                          <div className="p-2.5 bg-white rounded-xl shadow-sm group-hover:bg-white/20 group-hover:text-white transition-colors">
                            <Scan className="w-5 h-5 text-slate-900" />
                          </div>
                          <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-white/50" />
                        </div>
                        <p className="font-bold text-slate-900 group-hover:text-white text-lg">
                          Venue Scanner
                        </p>
                        <p className="text-xs font-medium text-gray-500 group-hover:text-white/80 mt-1">
                          Check-in attendees
                        </p>
                      </div>
                    </Link>
                  )}

                  <Separator />

                  <Link href="/" className="block group">
                    <div className="p-4 rounded-2xl border border-transparent hover:bg-gray-50 transition-colors flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-2.5 bg-gray-100 rounded-xl text-gray-500 group-hover:bg-white group-hover:shadow-sm transition-all">
                          <Ticket className="w-5 h-5" />
                        </div>
                        <span className="font-bold text-slate-700 group-hover:text-slate-900">
                          My Tickets
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-slate-400" />
                    </div>
                  </Link>
                  <button className="w-full text-left p-4 rounded-2xl border border-transparent hover:bg-red-50 transition-colors flex items-center justify-between group/logout">
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 bg-red-50 rounded-xl text-red-500 group-hover:bg-red-100 transition-all">
                        <LogOut className="w-5 h-5" />
                      </div>
                      <span className="font-bold text-red-600 group-hover:text-red-700">
                        Log Out
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
