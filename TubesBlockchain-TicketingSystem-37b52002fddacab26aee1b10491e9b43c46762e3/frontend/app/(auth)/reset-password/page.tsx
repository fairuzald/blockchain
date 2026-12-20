'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Ticket } from 'lucide-react';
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

export default function ResetPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmit(data: ResetPasswordFormValues) {
    setIsLoading(true);
    try {
      console.log('Reset Password Submitted:', data);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Password reset successful!');
      // Redirect to login after short delay
      setTimeout(() => {
        router.push('/login');
      }, 1500);
    } catch (error) {
      toast.error('Failed to reset password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-[#f8f9fa] to-[#e9ecef]">
      <div className="w-full max-w-[608px] bg-white rounded-[24px] p-10 flex flex-col items-center gap-10 shadow-lg">
        {/* Header / Logo */}
        <div className="flex flex-col items-center gap-6">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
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
            <H3 color="primary">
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
            className="flex flex-col gap-6 w-full max-w-[400px]"
          >
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel>
                    <Typography level="sm" weight="medium" color="primary">New Password</Typography>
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
                    <Typography level="sm" weight="medium" color="primary">Re-enter Password</Typography>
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

            <div className="flex flex-col gap-4 mt-2 items-center">
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-[49px] rounded-[16px] bg-[#3337BF] hover:bg-[#2b2fa3] text-white text-sm font-normal disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Resetting...' : 'Reset Password'}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
