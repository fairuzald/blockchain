'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Ticket } from 'lucide-react';
import Link from 'next/link';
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
import { useRedirectIfAuthenticated } from '@/lib/auth';
import { postApiAuthForgotPassword } from '@/sdk/output/sdk.gen';

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  useRedirectIfAuthenticated('/');

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(data: ForgotPasswordFormValues) {
    await safeApiCall(
      postApiAuthForgotPassword({
        body: { email: data.email },
      }),
      {
        successMessage:
          'Reset link sent! If the email exists, checking your inbox.',
        errorMessage: 'Failed to send reset link. Please try again.',
        onSuccess: () => {
          form.reset();
        },
      }
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-linear-to-br from-[#f8f9fa] to-[#e9ecef]">
      <div className="w-full max-w-[608px] bg-white rounded-[24px] p-10 flex flex-col items-center gap-10 shadow-lg">
        {/* Header / Logo */}
        <div className="flex flex-col items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="bg-[#222222] p-2 rounded-lg text-white">
              <Ticket size={24} />
            </div>
            <Typography
              level="xl"
              weight="bold"
              className="text-[#222222] font-poppins"
            >
              TixChain
            </Typography>
          </Link>

          <div className="text-center flex flex-col gap-2">
            <H3 color="primary" className="text-center">
              Forgot Password
            </H3>
            <P color="muted" align="center" className="max-w-[400px]">
              Please enter your email address associated with your account.
              We&apos;ll send you a link to reset your password.
            </P>
          </div>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-6 w-full max-w-[400px]"
          >
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    <Typography level="sm" weight="medium" color="primary">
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

            <div className="flex flex-col gap-4 mt-2 items-center">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-[49px] rounded-[16px] bg-[#3337BF] hover:bg-[#2b2fa3] text-white text-sm font-normal disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Sending...' : 'Send Reset Link'}
              </Button>

              <Link
                href="/login"
                className="hover:underline flex items-center gap-1"
              >
                <Typography level="sm" weight="medium" color="primary">
                  &larr; Return to Login
                </Typography>
              </Link>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
