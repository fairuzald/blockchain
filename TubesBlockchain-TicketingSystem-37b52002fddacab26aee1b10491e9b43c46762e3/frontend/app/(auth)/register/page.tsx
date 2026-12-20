'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FieldPath, SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { H3, P, Typography } from '@/components/ui/typography';

const walletRegex = /^0x[a-fA-F0-9]{40}$/;

const formSchema = z
  .object({
    fullName: z.string().min(2, 'Name must be at least 2 characters'),
    displayName: z.string().optional(),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    walletAddress: z
      .string()
      .regex(walletRegex, 'Invalid wallet address (must be 0x...)'),
    phone: z.string().optional(),
    ensName: z.string().optional(),
    role: z.enum(['BUYER', 'ORGANIZER', 'VENUE', 'ADMIN']),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof formSchema>;

interface Step {
  id: number;
  title: string;
  fields: FieldPath<RegisterFormValues>[];
}

const STEPS: Step[] = [
  {
    id: 1,
    title: 'Account Details',
    fields: ['email', 'password', 'confirmPassword'],
  },
  {
    id: 2,
    title: 'Personal Profile',
    fields: ['fullName', 'role', 'phone'],
  },
  {
    id: 3,
    title: 'Additional Info',
    fields: ['walletAddress', 'ensName', 'displayName'],
  },
];

export default function RegisterPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(formSchema),
    mode: 'onChange',
    defaultValues: {
      fullName: '',
      displayName: '',
      email: '',
      password: '',
      confirmPassword: '',
      walletAddress: '',
      phone: '',
      ensName: '',
      role: 'BUYER' as const,
    },
  });

  const selectedRole = form.watch('role');

  const onSubmit: SubmitHandler<RegisterFormValues> = async data => {
    setIsLoading(true);
    try {
      console.log('Form Submitted:', data);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast.success('Account created successfully! Redirecting to login...');
      // Handle registration logic here
      setTimeout(() => {
        router.push('/login');
      }, 1500);
    } catch (error) {
      toast.error('Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const nextStep = async () => {
    const fields = STEPS[currentStep - 1].fields;

    // Trigger validation for current step fields
    const isValid = await form.trigger(fields);

    if (isValid) {
      if (currentStep < STEPS.length) {
        setDirection(1);
        setCurrentStep(prev => prev + 1);
      } else {
        await form.handleSubmit(data =>
          onSubmit(data as unknown as RegisterFormValues)
        )();
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setDirection(-1);
      setCurrentStep(prev => prev - 1);
    }
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 50 : -50,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 50 : -50,
      opacity: 0,
    }),
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-[#f8f9fa] to-[#e9ecef]">
      <div className="bg-white rounded-[16px] shadow-xl flex w-full max-w-[1232px] min-h-[800px] overflow-hidden">
        {/* Left Side - Form */}
        <div className="w-full lg:w-[626px] p-8 md:p-16 flex flex-col justify-center items-center relative">
          <div className="w-full max-w-[400px] flex flex-col gap-6 my-auto">
            <div className="text-center lg:text-left mb-2">
              <H3 color="primary" className="mb-2">
                Create Account
              </H3>
              <P color="muted" level="sm">
                Step {currentStep} of {STEPS.length}:{' '}
                {STEPS[currentStep - 1].title}
              </P>
            </div>

            {/* Progress Indicators */}
            <div className="flex gap-2 mb-4">
              {STEPS.map(step => (
                <div
                  key={step.id}
                  className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                    step.id <= currentStep ? 'bg-[#3337BF]' : 'bg-gray-200'
                  }`}
                />
              ))}
            </div>

            <Form {...form}>
              <form
                onSubmit={e => e.preventDefault()}
                className="flex flex-col gap-5 w-full"
              >
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={currentStep}
                    custom={direction}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      duration: 0.3,
                      type: 'spring',
                      stiffness: 300,
                      damping: 30,
                    }}
                    className="flex flex-col gap-5 w-full"
                  >
                    {/* Step 1: Account Info */}
                    {currentStep === 1 && (
                      <>
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem className="space-y-1">
                              <FormLabel>
                                <Typography level="sm" weight="medium" color="primary">Email</Typography>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="email"
                                  placeholder="mail@website.com"
                                  variant="auth"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem className="space-y-1">
                              <FormLabel>
                                <Typography level="sm" weight="medium" color="primary">Password</Typography>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="password"
                                  placeholder="Min. 8 characters"
                                  variant="auth"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="confirmPassword"
                          render={({ field }) => (
                            <FormItem className="space-y-1">
                              <FormLabel>
                                <Typography level="sm" weight="medium" color="primary">Confirm Password</Typography>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="password"
                                  placeholder="Confirm Password"
                                  variant="auth"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </>
                    )}

                    {/* Step 2: Personal Info */}
                    {currentStep === 2 && (
                      <>
                        <FormField
                          control={form.control}
                          name="fullName"
                          render={({ field }) => (
                            <FormItem className="space-y-1">
                              <FormLabel>
                                <Typography level="sm" weight="medium" color="primary">Full Name</Typography>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="John Doe"
                                  variant="auth"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="role"
                          render={({ field }) => (
                            <FormItem className="space-y-1">
                              <FormLabel>
                                <Typography level="sm" weight="medium" color="primary">Role</Typography>
                              </FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                value={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger
                                    variant="default"
                                    className="h-[52px] rounded-[16px] border border-[#6A6A6A] text-[#222222]"
                                  >
                                    <SelectValue placeholder="Select a role" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="BUYER">Buyer</SelectItem>
                                  <SelectItem value="ORGANIZER">
                                    Organizer
                                  </SelectItem>
                                  <SelectItem value="VENUE">Venue</SelectItem>
                                  <SelectItem value="ADMIN">Admin</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem className="space-y-1">
                              <FormLabel>
                                <Typography level="sm" weight="medium" color="primary">Phone (Optional)</Typography>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="+1 234 567 890"
                                  variant="auth"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </>
                    )}

                    {/* Step 3: Blockchain Info & Display Name */}
                    {currentStep === 3 && (
                      <>
                        {selectedRole === 'ORGANIZER' && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                          >
                            <FormField
                              control={form.control}
                              name="displayName"
                              render={({ field }) => (
                                <FormItem className="space-y-1 mb-5">
                                  <FormLabel>
                                    <Typography level="sm" weight="medium" color="primary">Display Name (Organization Name)</Typography>
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="My Organization"
                                      variant="auth"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </motion.div>
                        )}

                        <FormField
                          control={form.control}
                          name="walletAddress"
                          render={({ field }) => (
                            <FormItem className="space-y-1">
                              <FormLabel>
                                <Typography level="sm" weight="medium" color="primary">Wallet Address</Typography>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="0x..."
                                  variant="auth"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="ensName"
                          render={({ field }) => (
                            <FormItem className="space-y-1">
                              <FormLabel>
                                <Typography level="sm" weight="medium" color="primary">ENS Name (Optional)</Typography>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="john.eth"
                                  variant="auth"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>

                <div className="flex gap-4 mt-6">
                  {currentStep > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={prevStep}
                      disabled={isLoading}
                      className="flex-1 h-[49px] rounded-[16px] border-[#6A6A6A] text-[#222222] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Back
                    </Button>
                  )}
                  <Button
                    type="button"
                    onClick={nextStep}
                    disabled={isLoading}
                    className="flex-1 h-[49px] rounded-[16px] bg-[#3337BF] hover:bg-[#2b2fa3] text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading && currentStep === STEPS.length
                      ? 'Creating account...'
                      : currentStep === STEPS.length
                        ? 'Sign Up'
                        : 'Next'}
                  </Button>
                </div>
              </form>
            </Form>

            <div className="flex justify-center items-center gap-2 pb-8 mt-auto lg:mt-0">
              <Typography level="base" color="muted">
                Already have an account?
              </Typography>
              <Link
                href="/login"
                className="hover:underline"
              >
                <Typography level="base" weight="medium" color="primary">Log In</Typography>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Side - Image Overlay */}
        <div className="hidden lg:flex w-[606px] relative bg-[#14164C] items-center justify-center text-center overflow-hidden h-auto">
          <div className="absolute inset-0 z-0">
            <Image
              src="https://images.unsplash.com/photo-1493225255756-d9584f8606e9?q=80&w=2000&auto=format&fit=crop"
              alt="Concert Crowd"
              fill
              className="object-cover opacity-50"
            />
          </div>

          <div className="relative z-10 flex flex-col gap-2 p-8">
            <H3 className="text-white">Welcome Here</H3>
            <P className="text-white" weight="medium">
              Create an account to make reservations
            </P>
          </div>
        </div>
      </div>
    </div>
  );
}
