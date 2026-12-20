'use client';

import { H2, Typography } from '@/components/ui/typography';
import { motion } from 'framer-motion';
import { Ticket } from 'lucide-react';

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] bg-[#F0F2F5] flex flex-col items-center justify-center font-sans">
      {/* Background Ambience & Grid */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#3D37F1] rounded-full blur-[140px] opacity-[0.02] animate-pulse" />
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808015_1px,transparent_1px),linear-gradient(to_bottom,#80808015_1px,transparent_1px)] bg-[size:24px_24px] mask-gradient-to-b" />
      </div>

      <div className="relative z-10 flex flex-col items-center">
        {/* Logo Animation */}
        <div className="relative w-32 h-32 mb-10 flex items-center justify-center">
          {/* Outer Ring */}
          <motion.div
            className="absolute inset-0 border-[6px] border-transparent border-t-[#3D37F1] border-r-[#F5167E]/80 rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          />
          {/* Inner Ring */}
          <motion.div
            className="absolute inset-5 border-[6px] border-transparent border-b-[#F5167E] border-l-[#3D37F1]/80 rounded-full"
            animate={{ rotate: -360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          />

          {/* Center Icon */}
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="bg-white p-6 rounded-[2rem] shadow-2xl shadow-indigo-100 flex items-center justify-center z-10 border border-slate-50"
          >
            <Ticket className="w-10 h-10 text-[#3D37F1] fill-[#3D37F1]/10" />
          </motion.div>
        </div>
        {/* Text with Typewriter Effect */}r
        <H2
          align="center"
          level={'4xl'}
          className="font-black text-slate-900 tracking-tight mb-4 drop-shadow-sm"
        >
          TixChain
        </H2>
        <div className="h-6 overflow-hidden flex justify-center">
          <motion.div
            key="loading-text"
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
              Loading...
            </Typography>
          </motion.div>
        </div>
        {/* Progress Bar */}
        <div className="w-64 h-2 bg-slate-200 rounded-full mt-10 overflow-hidden relative shadow-inner">
          <motion.div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#3D37F1] to-[#F5167E] rounded-full w-full origin-left shadow-lg shadow-[#3D37F1]/40"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      </div>
    </div>
  );
}
