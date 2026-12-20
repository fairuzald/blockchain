'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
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
import { H3, P, Typography } from '@/components/ui/typography';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(data: LoginFormValues) {
    setIsLoading(true);
    try {
      console.log('Login Submitted:', data);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Login successful! Redirecting...');
      // Handle login logic here
      setTimeout(() => {
        router.push('/');
      }, 1500);
    } catch (error) {
      toast.error('Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-[#f8f9fa] to-[#e9ecef]">
      <div className="bg-white rounded-[16px] shadow-xl flex w-full max-w-[1232px] min-h-[800px] overflow-hidden">
        {/* Left Side - Form */}
        <div className="w-full lg:w-[616px] p-8 md:p-16 flex flex-col justify-center items-center relative">
          <div className="w-full max-w-[400px] flex flex-col gap-8 my-auto">
            <div className="text-center lg:text-left mb-2">
              <H3 color="primary" className="mb-2">
                Welcome Back
              </H3>
              <P color="muted" level="sm">
                Please enter your details to sign in.
              </P>
            </div>

            <div className="flex flex-col gap-4">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="flex flex-col gap-6 w-full"
                >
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
                            placeholder="Password"
                            variant="auth"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end">
                    <Link
                      href="/forgot-password"
                      className="hover:underline"
                    >
                      <Typography level="sm" color="primary">Forgot Password?</Typography>
                    </Link>
                  </div>

                  <div className="flex flex-col gap-4 mt-2">
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full h-[49px] rounded-[16px] bg-[#3337BF] hover:bg-[#2b2fa3] text-white text-sm font-normal disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? 'Logging in...' : 'Log In'}
                    </Button>
                  </div>
                </form>
              </Form>
            </div>

            <div className="flex justify-center items-center gap-2">
              <Typography level="base" color="muted">
                Don't have an account?
              </Typography>
              <Link
                href="/register"
                className="hover:underline"
              >
                <Typography level="base" weight="medium" color="primary">Sign Up</Typography>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Side - Image Overlay */}
        <div className="hidden lg:flex w-[616px] relative bg-[#14164C] items-center justify-center text-center overflow-hidden h-auto">
          <div className="absolute inset-0 z-0">
            <Image
              src="https://images.unsplash.com/photo-1493225255756-d9584f8606e9?q=80&w=2000&auto=format&fit=crop"
              alt="Concert Crowd"
              fill
              className="object-cover opacity-50"
            />
          </div>

          <div className="relative z-10 flex flex-col gap-2 p-8">
            <H3 className="text-white">Welcome Back</H3>
            <P className="text-white" weight="medium">
              Access your personal account by logging in
            </P>
          </div>
        </div>
      </div>
    </div>
  );
}
