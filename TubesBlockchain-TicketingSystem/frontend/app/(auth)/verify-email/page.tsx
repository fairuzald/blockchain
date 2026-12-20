'use client';

import { Button } from '@/components/ui/button';
import { H2, Typography } from '@/components/ui/typography';
import { safeApiCall } from '@/lib/api';
import { postApiAuthVerifyEmail } from '@/sdk/output/sdk.gen';
import { motion } from 'framer-motion';
import { CheckCircle, Mail, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';

type VerificationStatus = 'verifying' | 'success' | 'error';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<VerificationStatus>('verifying');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const hasRun = useRef(false);

  useEffect(() => {
    async function verifyEmail() {
      if (!token) {
        setStatus('error');
        setErrorMessage('No verification token provided.');
        return;
      }

      if (hasRun.current) return;
      hasRun.current = true;

      await safeApiCall(postApiAuthVerifyEmail({ body: { token } }), {
        silent: true,
        onSuccess: () => {
          setStatus('success');
          setTimeout(() => {
            router.push('/login');
          }, 1500);
        },
        onError: error => {
          setStatus('error');
          let capturedError = '';
          if (
            error &&
            typeof error === 'object' &&
            'message' in error &&
            typeof error.message === 'string'
          ) {
            capturedError = error.message;
          }
          setErrorMessage(
            capturedError || 'The verification link is invalid or has expired.'
          );
        },
      });
    }

    verifyEmail();
  }, [token, router]);

  return (
    <div className="fixed inset-0 z-100 bg-[#F0F2F5] flex flex-col items-center justify-center font-sans">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#3D37F1] rounded-full blur-[140px] opacity-[0.02] animate-pulse" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808015_1px,transparent_1px),linear-gradient(to_bottom,#80808015_1px,transparent_1px)] bg-size-[24px_24px] mask-gradient-to-b" />
      </div>

      <div className="relative z-10 flex flex-col items-center">
        <div className="relative w-32 h-32 mb-10 flex items-center justify-center">
          {status === 'verifying' && (
            <>
              <motion.div
                className="absolute inset-0 border-[6px] border-transparent border-t-[#3D37F1] border-r-[#F5167E]/80 rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
              />
              <motion.div
                className="absolute inset-5 border-[6px] border-transparent border-b-[#F5167E] border-l-[#3D37F1]/80 rounded-full"
                animate={{ rotate: -360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              />
            </>
          )}

          <motion.div
            animate={status === 'verifying' ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 1.5, repeat: Infinity }}
            className={`p-6 rounded-4xl shadow-2xl flex items-center justify-center z-10 border border-slate-50 ${
              status === 'success'
                ? 'bg-green-50 shadow-green-100'
                : status === 'error'
                ? 'bg-red-50 shadow-red-100'
                : 'bg-white shadow-indigo-100'
            }`}
          >
            {status === 'verifying' && (
              <Mail className="w-10 h-10 text-[#3D37F1] fill-[#3D37F1]/10" />
            )}
            {status === 'success' && (
              <CheckCircle className="w-10 h-10 text-green-600" />
            )}
            {status === 'error' && (
              <XCircle className="w-10 h-10 text-red-600" />
            )}
          </motion.div>
        </div>

        <H2
          align="center"
          level={'4xl'}
          className="font-black text-slate-900 tracking-tight mb-4 drop-shadow-sm"
        >
          {status === 'verifying' && 'Verifying Email'}
          {status === 'success' && 'Email Verified!'}
          {status === 'error' && 'Verification Failed'}
        </H2>

        <div className="h-auto overflow-hidden flex flex-col items-center justify-center max-w-md text-center px-4">
          {status === 'verifying' && (
            <motion.div
              key="verifying-text"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: 0.5,
                repeat: Infinity,
                repeatType: 'reverse',
                repeatDelay: 1,
              }}
            >
              <Typography
                align="center"
                level={'lg'}
                className="text-slate-600 font-bold tracking-[0.2em] uppercase"
              >
                Please wait...
              </Typography>
            </motion.div>
          )}

          {status === 'success' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center"
            >
              <Typography
                align="center"
                level={'base'}
                className="text-slate-600 mb-6"
              >
                Your email has been successfully verified. You can now log in to
                your account.
              </Typography>
              <Link href="/login">
                <Button shape="pill" className="px-8">
                  Go to Login
                </Button>
              </Link>
            </motion.div>
          )}

          {status === 'error' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center gap-6"
            >
              <Typography
                align="center"
                level={'base'}
                className="text-slate-600"
              >
                {errorMessage}
              </Typography>
              <div className="flex gap-4 justify-center">
                <Link href="/register">
                  <Button variant="outline" shape="pill" className="px-6">
                    Register Again
                  </Button>
                </Link>
                <Link href="/login">
                  <Button shape="pill" className="px-6">
                    Go to Login
                  </Button>
                </Link>
              </div>
            </motion.div>
          )}
        </div>

        {status === 'verifying' && (
          <div className="w-64 h-2 bg-slate-200 rounded-full mt-10 overflow-hidden relative shadow-inner">
            <motion.div
              className="absolute inset-y-0 left-0 bg-linear-to-r from-[#3D37F1] to-[#F5167E] rounded-full w-full origin-left shadow-lg shadow-[#3D37F1]/40"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="fixed inset-0 z-100 bg-[#F0F2F5] flex items-center justify-center">
          <Typography level="lg" className="text-slate-600">
            Loading...
          </Typography>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
