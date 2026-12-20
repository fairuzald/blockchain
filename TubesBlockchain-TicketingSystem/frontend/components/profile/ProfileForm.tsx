'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileUploader } from '@/components/ui/file-uploader';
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
import { Separator } from '@/components/ui/separator';
import { H1, H3, P, Typography } from '@/components/ui/typography';
import { ConnectWalletButton } from '@/components/wallet/ConnectWalletButton';
import { safeApiCall } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { QUICK_ACTIONS, Role } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { putApiUsersProfile } from '@/sdk/output/sdk.gen';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  ChevronRight,
  Copy,
  Edit,
  Globe,
  LogOut,
  Mail,
  Phone,
  Sparkles,
  Wallet,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useAccount } from 'wagmi';
import * as z from 'zod';

const profileSchema = z.object({
  fullName: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .optional()
    .or(z.literal('')),
  displayName: z
    .string()
    .min(2, 'Display name must be at least 2 characters')
    .optional()
    .or(z.literal('')),
  phone: z.string().optional(),
  ensName: z.string().optional(),
  walletAddress: z.string().optional(),
  avatar: z.union([z.instanceof(File), z.string(), z.null()]).optional(),
  email: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  initialData?: ProfileFormValues & {
    role?: string;
    avatar?: string;
    email?: string;
  };
  isEditing?: boolean;
}

export function ProfileForm({
  initialData,
  isEditing = false,
}: ProfileFormProps) {
  const router = useRouter();
  const { logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const { address: connectedAddress, isConnected } = useAccount();

  const handleCopy = () => {
    if (initialData?.walletAddress) {
      navigator.clipboard.writeText(initialData.walletAddress);
      toast.success('Address copied to clipboard');
    }
  };

  const isOrganizer = initialData?.role === Role.ORGANIZER;

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: initialData || {
      fullName: '',
      displayName: '',
      phone: '',
      ensName: '',
      walletAddress: '',
      email: '',
    },
  });

  useEffect(() => {
    if (isConnected && connectedAddress) {
      const currentWallet = form.getValues('walletAddress');
      if (currentWallet !== connectedAddress) {
        form.setValue('walletAddress', connectedAddress, {
          shouldValidate: true,
          shouldDirty: true,
        });
      }
    }
  }, [isConnected, connectedAddress, form]);

  const onSubmit = async (data: ProfileFormValues) => {
    setLoading(true);

    await safeApiCall(
      putApiUsersProfile({
        body: {
          fullName: data.fullName,
          displayName: data.displayName,
          phone: data.phone,
          ensName: data.ensName,
          walletAddress: data.walletAddress,
          avatar: data.avatar instanceof File ? data.avatar : undefined,
        },
      }),
      {
        successMessage: 'Profile updated successfully',
        errorMessage: 'Failed to update profile',
        onSuccess: () => {
          if (isEditing) router.push('/profile');
          router.refresh();
        },
      }
    );

    setLoading(false);
  };

  const role = initialData?.role || Role.BUYER;

  return (
    <div className={isEditing ? 'max-w-2xl mx-auto' : 'max-w-5xl mx-auto'}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div
            className={`grid grid-cols-1 ${
              !isEditing ? 'md:grid-cols-3' : ''
            } gap-8`}
          >
            {/* MAIN CONTENT COLUMN */}
            <div className={`${!isEditing ? 'md:col-span-2' : ''} space-y-4`}>
              {/* 1. IDENTITY & BASIC INFO */}
              <div className="relative group overflow-hidden rounded-3xl bg-white border border-gray-100 shadow-xl shadow-slate-200/50">
                {/* Gradient Mesh Background */}
                <div className="absolute inset-0 bg-linear-to-br from-[#3D37F1]/5 via-[#F5167E]/5 to-transparent opacity-100" />
                <div className="absolute top-0 right-0 w-64 h-64 bg-linear-to-bl from-[#3D37F1]/10 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

                <div className="relative p-4 flex flex-col sm:flex-row gap-8 items-start z-10">
                  <div className="relative shrink-0">
                    {isEditing ? (
                      <FormField
                        control={form.control}
                        name="avatar"
                        render={({ field: { value, onChange } }) => (
                          <FormItem>
                            <FormControl>
                              <FileUploader
                                variant="profile"
                                value={value}
                                onValueChange={onChange}
                                previewUrl={initialData?.avatar}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    ) : (
                      <div className="p-1 rounded-[1.8rem] bg-linear-to-br from-white to-gray-50 shadow-2xl">
                        <Avatar className="w-28 h-28 rounded-3xl object-cover">
                          <AvatarImage
                            src={initialData?.avatar}
                            className="object-cover"
                          />
                          <AvatarFallback className="rounded-3xl text-3xl font-black bg-slate-900 text-white">
                            {initialData?.fullName?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                    )}

                    {!isEditing && (
                      <div
                        className="absolute -top-2 -left-2 bg-linear-to-r from-yellow-400 to-orange-500 text-white p-1.5 rounded-full shadow-lg border-2 border-white"
                        title="Premium Member"
                      >
                        <Sparkles className="w-3.5 h-3.5 fill-white" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 w-full space-y-1 pt-2">
                    {isEditing ? (
                      <div className="space-y-2">
                        <FormField
                          control={form.control}
                          name="fullName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <Typography
                                  level="xs"
                                  weight="bold"
                                  color="muted"
                                  className="uppercase tracking-widest"
                                >
                                  Full Name
                                </Typography>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  variant="profileIdentity"
                                  className="h-12 font-bold"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        {isOrganizer && (
                          <FormField
                            control={form.control}
                            name="displayName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>
                                  <Typography
                                    level="xs"
                                    weight="bold"
                                    color="muted"
                                    className="uppercase tracking-widest"
                                  >
                                    Display Name
                                  </Typography>
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    {...field}
                                    variant="profileIdentity"
                                    className="h-11 font-medium bg-white/70"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        )}
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <Typography
                                  level="xs"
                                  weight="bold"
                                  color="muted"
                                  className="uppercase tracking-widest"
                                >
                                  Email Address
                                </Typography>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  readOnly
                                  variant="profileIdentity"
                                  className="h-11 font-medium bg-white/70 cursor-not-allowed opacity-70"
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                    ) : (
                      <div>
                        <div className="flex flex-wrap items-center gap-3 mb-1">
                          <H1 color="primary">{initialData?.fullName}</H1>
                          <Badge className="bg-slate-900 text-white font-bold border-0 px-2.5 py-0.5 shadow-lg shadow-slate-900/20">
                            {role}
                          </Badge>
                        </div>
                        {isOrganizer && initialData?.displayName && (
                          <P
                            weight="bold"
                            color="muted"
                            className="flex items-center gap-2 mb-2"
                          >
                            <Typography className="text-[#3D37F1]">
                              @
                            </Typography>
                            {initialData?.displayName}
                          </P>
                        )}
                        <P
                          weight="medium"
                          color="muted"
                          className="flex items-center gap-2 text-sm"
                        >
                          <Mail className="w-4 h-4 text-slate-400" />
                          {initialData?.email}
                        </P>
                      </div>
                    )}

                    {!isEditing && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        <Link href="/profile/edit">
                          <Button variant="profileAction">
                            <Edit className="w-3.5 h-3.5 mr-2" /> Edit Details
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 2. CONTACT & WALLET DETAILS */}
              <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-xl shadow-slate-200/40 space-y-8 relative overflow-hidden">
                {/* Decorative Blob */}
                <div className="absolute top-0 left-0 w-32 h-32 bg-blue-50 rounded-br-[4rem] -z-10 opacity-50" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5" />
                      <Typography
                        level="xs"
                        weight="bold"
                        color="muted"
                        className="uppercase tracking-widest"
                      >
                        Phone Number
                      </Typography>
                    </Label>
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input
                              {...field}
                              variant="profileContact"
                              readOnly={!isEditing}
                              className={cn(
                                !isEditing &&
                                  'bg-gray-50/50 border-transparent text-primary font-bold px-4 py-3 h-auto shadow-none'
                              )}
                            />
                          </FormControl>
                          {isEditing && <FormMessage />}
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5" />
                      <Typography
                        level="xs"
                        weight="bold"
                        color="muted"
                        className="uppercase tracking-widest"
                      >
                        ENS Name
                      </Typography>
                    </Label>
                    <FormField
                      control={form.control}
                      name="ensName"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input
                              {...field}
                              value={field.value ?? ''}
                              variant="profileContact"
                              readOnly={!isEditing}
                              className={cn(
                                !isEditing &&
                                  'bg-gray-50/50 border-transparent text-primary font-bold px-4 py-3 h-auto shadow-none'
                              )}
                            />
                          </FormControl>
                          {isEditing && <FormMessage />}
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="bg-linear-to-r from-slate-800 to-slate-700 rounded-2xl p-1 shadow-lg">
                  <div className="bg-slate-800 rounded-xl p-5 relative overflow-hidden">
                    {/* Inner Shine */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-[#3D37F1] opacity-30 blur-[80px]" />

                    <div className="flex items-center justify-between mb-4 relative z-10">
                      <Label className="flex items-center gap-2">
                        <Wallet className="w-3.5 h-3.5 text-white/70" />
                        <Typography
                          level="xs"
                          weight="bold"
                          className="text-white/70 uppercase tracking-widest"
                        >
                          Connected Wallet
                        </Typography>
                      </Label>
                      <div className="flex items-center gap-1.5 bg-green-500/20 px-2 py-0.5 rounded border border-green-500/20">
                        <Zap className="w-3 h-3 fill-current text-green-400" />
                        <Typography
                          level="xs"
                          weight="bold"
                          className="text-green-400"
                        >
                          ACTIVE
                        </Typography>
                      </div>
                    </div>

                    <div className="relative z-10">
                      {isEditing ? (
                        <FormField
                          control={form.control}
                          name="walletAddress"
                          render={({ field }) => (
                            <FormItem>
                              <div className="flex flex-col gap-3">
                                <div className="flex items-center justify-between gap-4">
                                  <div className="flex-1 relative">
                                    <FormControl>
                                      <Input
                                        {...field}
                                        value={field.value ?? ''}
                                        variant="profileWallet"
                                        className={cn(
                                          'h-12 pl-11 bg-slate-900/50 border-white/10 text-white placeholder:text-white/30',
                                          isConnected &&
                                            'cursor-not-allowed opacity-80'
                                        )}
                                        placeholder="0x... or connect wallet"
                                        readOnly={isConnected}
                                      />
                                    </FormControl>
                                    <Wallet className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/70" />
                                  </div>
                                  <div className="shrink-0">
                                    <ConnectWalletButton
                                      variant="purple"
                                      size="sm"
                                    />
                                  </div>
                                </div>
                                {isConnected && connectedAddress && (
                                  <div className="flex items-center gap-2 px-1">
                                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                                    <Typography
                                      level="xs"
                                      className="text-green-400 font-mono"
                                    >
                                      Connected
                                    </Typography>
                                  </div>
                                )}
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      ) : (
                        <div className="flex items-center gap-3">
                          <div className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 font-mono text-sm text-white/90 truncate shadow-inner hover:bg-white/10 transition-colors">
                            {initialData?.walletAddress}
                          </div>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            onClick={handleCopy}
                            className="rounded-xl shrink-0 h-12 w-12 text-white/70 hover:text-white hover:bg-white/10"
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
                    variant="profileCancel"
                    onClick={() => router.back()}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    variant="profileSave"
                  >
                    Save Changes
                  </Button>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: QUICK ACTIONS (Only in View Mode) */}
            {!isEditing && (
              <div className="space-y-4">
                <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-xl shadow-slate-200/30 sticky top-32">
                  <H3 className="uppercase tracking-widest mb-6 px-2">
                    Quick Actions
                  </H3>

                  <div className="space-y-2">
                    {(() => {
                      // Default to Buyer actions if role doesn't match specific ones
                      const userRole =
                        role && role in QUICK_ACTIONS ? role : Role.BUYER;
                      const actions =
                        QUICK_ACTIONS[userRole] || QUICK_ACTIONS[Role.BUYER];

                      return actions.map((action, index) =>
                        action.barStyle ? (
                          <Link
                            key={index}
                            href={action.href}
                            className="block group"
                          >
                            <div className="p-4 rounded-2xl border border-transparent hover:bg-gray-50 transition-colors flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <div className="p-2.5 bg-gray-100 rounded-xl text-gray-500 group-hover:bg-white group-hover:shadow-sm transition-all group-hover:text-white">
                                  <action.icon className="w-5 h-5 " />
                                </div>
                                <Typography
                                  as="span"
                                  weight="bold"
                                  className={` group-hover:text-slate-900`}
                                >
                                  {action.label}
                                </Typography>
                              </div>
                              <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-slate-400" />
                            </div>
                          </Link>
                        ) : (
                          <Link
                            key={index}
                            href={action.href}
                            className="block group relative"
                          >
                            <div
                              className={`absolute inset-0 ${action.accent} rounded-2xl blur opacity-0 group-hover:opacity-40 transition-opacity duration-500`}
                            />
                            <div
                              className={`relative bg-slate-50 ${action.hoverBg} border border-transparent p-5 rounded-2xl transition-all duration-300 group-hover:-translate-y-1`}
                            >
                              <div className="flex items-center justify-between mb-3">
                                <div className="p-2.5 bg-white rounded-xl shadow-sm group-hover:bg-white/10 group-hover:text-white transition-colors">
                                  <action.icon
                                    className={`w-5 h-5  text-current`}
                                  />
                                </div>
                                <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-white/70" />
                              </div>
                              <div className="flex flex-col gap-1">
                                <Typography
                                  level="lg"
                                  weight="bold"
                                  className={` group-hover:text-white`}
                                >
                                  {action.label}
                                </Typography>
                                <Typography
                                  level="xs"
                                  weight="medium"
                                  className="text-gray-500 group-hover:text-white/60"
                                >
                                  {action.description}
                                </Typography>
                              </div>
                            </div>
                          </Link>
                        )
                      );
                    })()}

                    <Separator />

                    <button
                      onClick={logout}
                      className="w-full text-left p-4 rounded-2xl border border-transparent hover:bg-red-50 transition-colors flex items-center justify-between group/logout"
                      type="button"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2.5 bg-red-50 rounded-xl text-red-500 group-hover:bg-red-100 transition-all">
                          <LogOut className="w-5 h-5" />
                        </div>
                        <Typography
                          as="span"
                          weight="bold"
                          className="text-red-600 group-hover:text-red-700"
                        >
                          Log Out
                        </Typography>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}
