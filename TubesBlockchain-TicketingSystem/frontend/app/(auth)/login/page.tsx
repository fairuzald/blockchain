'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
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
import { safeApiCall } from '@/lib/api';
import { setAuthTokens, useRedirectIfAuthenticated } from '@/lib/auth';
import { postApiAuthLogin } from '@/sdk/output/sdk.gen';
import type { LoginDto } from '@/sdk/output/types.gen';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();

  // Redirect to home if already logged in
  useRedirectIfAuthenticated('/');

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(
    data: LoginFormValues,
    event?: React.BaseSyntheticEvent
  ) {
    if (event) {
      event.preventDefault();
    }
    const loginPayload: LoginDto = {
      email: data.email,
      password: data.password,
    };

    await safeApiCall(postApiAuthLogin({ body: loginPayload }), {
      successMessage: 'Login successful! Redirecting...',
      errorMessage: 'Login failed. Please check your credentials.',
      onSuccess: authData => {
        // Store tokens using auth utility
        setAuthTokens(authData.token, authData.refreshToken);

        // Redirect to home page
        setTimeout(() => router.push('/'), 1500);
      },
    });
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-linear-to-br from-[#f8f9fa] to-[#e9ecef]">
      <div className="bg-white rounded-[16px] shadow-xl flex w-full max-w-[1232px] min-h-[600px] overflow-hidden">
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
                  className="flex flex-col gap-3 w-full"
                >
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <Typography
                            level="sm"
                            weight="medium"
                            color="primary"
                          >
                            Email
                          </Typography>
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
                      <FormItem>
                        <FormLabel>
                          <Typography
                            level="sm"
                            weight="medium"
                            color="primary"
                          >
                            Password
                          </Typography>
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
                    <Link href="/forgot-password" className="hover:underline">
                      <Typography level="sm" color="primary">
                        Forgot Password?
                      </Typography>
                    </Link>
                  </div>

                  <div className="flex flex-col gap-4 mt-2">
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full h-[49px] rounded-[16px] bg-[#3337BF] hover:bg-[#2b2fa3] text-white text-sm font-normal disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? 'Logging in...' : 'Log In'}
                    </Button>
                  </div>
                </form>
              </Form>
            </div>

            <div className="flex justify-center items-center gap-2">
              <Typography level="base" color="muted">
                Don&apos;t have an account?
              </Typography>
              <Link href="/register" className="hover:underline">
                <Typography level="base" weight="medium" color="primary">
                  Sign Up
                </Typography>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Side - Image Overlay */}
        <div className="hidden lg:flex w-[616px] relative bg-[#14164C] items-center justify-center text-center overflow-hidden h-auto">
          <div className="absolute inset-0 z-0">
            <Image
              src="https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=2000&auto=format&fit=crop"
              alt="Concert Crowd"
              fill
              className="object-cover opacity-50"
            />
          </div>

          <div className="relative z-10 flex flex-col gap-2 p-8">
            <H3 className="text-white text-center">Welcome Back</H3>
            <P className="text-white text-center" weight="medium">
              Access your personal account by logging in
            </P>
          </div>
        </div>
      </div>
    </div>
  );
}
