'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Ticket } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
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
import { postApiAuthResetPassword } from '@/sdk/output/sdk.gen';

const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(data: ResetPasswordFormValues) {
    if (!token) {
      form.setError('root', { message: 'Invalid or missing reset token.' });
      return;
    }

    await safeApiCall(
      postApiAuthResetPassword({
        body: { token, newPassword: data.password },
      }),
      {
        successMessage: 'Password reset successful!',
        errorMessage: 'Failed to reset password. The link may be expired.',
        onSuccess: () => {
          setTimeout(() => {
            router.push('/login');
          }, 1500);
        },
      }
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-linear-to-br from-[#f8f9fa] to-[#e9ecef]">
      <div className="w-full max-w-[608px] bg-white rounded-[24px] p-10 flex flex-col items-center gap-10 shadow-lg">
        {/* Header / Logo */}
        <div className="flex flex-col items-center gap-4">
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
              Reset Password
            </H3>
            <P color="muted" align="center" className="max-w-[400px]">
              Please enter your new password.
            </P>
          </div>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-4 w-full max-w-[400px]"
          >
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    <Typography level="sm" weight="medium" color="primary">
                      New Password
                    </Typography>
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
                <FormItem>
                  <FormLabel>
                    <Typography level="sm" weight="medium" color="primary">
                      Re-enter Password
                    </Typography>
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

            {form.formState.errors.root && (
              <p className="text-red-500 text-sm text-center">
                {form.formState.errors.root.message}
              </p>
            )}

            <div className="flex flex-col gap-4 mt-2 items-center">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-[49px] rounded-[16px] bg-[#3337BF] hover:bg-[#2b2fa3] text-white text-sm font-normal disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Resetting...' : 'Reset Password'}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          Loading...
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
