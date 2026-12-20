'use client';

import { Button } from '@/components/ui/button';
import { H2, P, Typography } from '@/components/ui/typography';
import { motion } from 'framer-motion';
import { ArrowLeft, Home, SearchX } from 'lucide-react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F0F2F5] flex flex-col items-center justify-center relative overflow-hidden font-sans selection:bg-[#3D37F1] selection:text-white">
      {/* BACKGROUND ELEMENTS */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(61,55,241,0.08),transparent_70%)]" />
        <div className="absolute top-[20%] right-[10%] w-96 h-96 bg-[#3D37F1] rounded-full blur-[100px] opacity-[0.1]" />
        <div className="absolute bottom-[20%] left-[10%] w-96 h-96 bg-[#F5167E] rounded-full blur-[100px] opacity-[0.1]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808015_1px,transparent_1px),linear-gradient(to_bottom,#80808015_1px,transparent_1px)] bg-size-[24px_24px] mask-gradient-to-b" />
      </div>

      <div className="container px-6 relative z-10 text-center flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 relative"
        >
          {/* Main Text */}
          <Typography
            as="h1"
            level="super"
            weight="extrabold"
            align="center"
            className="leading-[0.8] tracking-tighter text-transparent bg-clip-text bg-linear-to-b from-[#3D37F1]/20 to-[#F5167E]/20 select-none drop-shadow-sm p-0 m-0"
          >
            404
          </Typography>

          {/* Glitch Layer 1 - Blue */}
          <motion.div
            animate={{ x: [2, -2, 1, -1, 0], opacity: [1, 0.5, 1] }}
            transition={{ duration: 0.2, repeat: Infinity, repeatDelay: 3 }}
            className="absolute inset-0 pointer-events-none"
            style={{ clipPath: 'inset(40% 0 45% 0)' }}
          >
            <Typography
              level="super"
              weight="extrabold"
              align="center"
              className="leading-[0.8] tracking-tighter text-[#3D37F1] opacity-40 select-none w-full"
            >
              404
            </Typography>
          </motion.div>

          {/* Glitch Layer 2 - Pink */}
          <motion.div
            animate={{ x: [-2, 2, -1, 1, 0], opacity: [1, 0.5, 1] }}
            transition={{ duration: 0.3, repeat: Infinity, repeatDelay: 4 }}
            className="absolute inset-0 pointer-events-none"
            style={{ clipPath: 'inset(15% 0 80% 0)' }}
          >
            <Typography
              level="super"
              weight="extrabold"
              align="center"
              className="leading-[0.8] tracking-tighter text-[#F5167E] opacity-40 select-none w-full"
            >
              404
            </Typography>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="relative z-20 flex flex-col items-center"
        >
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="p-4 bg-white rounded-3xl shadow-2xl shadow-[#3D37F1]/20 border border-white ring-4 ring-white/50 animate-bounce-slow">
              <SearchX className="w-12 h-12 text-[#F5167E]" />
            </div>
          </div>

          <H2
            align="center"
            color="primary"
            className="mb-4 tracking-tight drop-shadow-sm"
          >
            Block Not Found
          </H2>

          <P
            align="center"
            level="lg"
            weight="bold"
            color="muted"
            className="max-w-lg mx-auto mb-10 leading-relaxed"
          >
            The page you are looking for might have been moved, deleted, or
            never existed on the chain.
          </P>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/">
              <Button className="h-14 px-8 rounded-2xl bg-slate-900 hover:bg-[#3D37F1] text-white shadow-xl shadow-slate-900/20 hover:shadow-[#3D37F1]/30 hover:-translate-y-1 transition-all">
                <Home className="w-5 h-5 mr-2.5" />
                <Typography level="lg" weight="bold" className="text-white">
                  Return Home
                </Typography>
              </Button>
            </Link>
            <Button
              variant="outline"
              className="h-14 px-8 rounded-2xl border-slate-300 text-slate-800 bg-white hover:bg-slate-50 hover:-translate-y-1 transition-all shadow-sm"
              onClick={() => window.history.back()}
            >
              <ArrowLeft className="w-5 h-5 mr-2.5" />
              <Typography level="lg" weight="bold" color="primary">
                Go Back
              </Typography>
            </Button>
          </div>
        </motion.div>
      </div>

      {/* FOOTER TICKER */}
      <div className="absolute bottom-0 w-full bg-white/60 backdrop-blur-xl border-t border-slate-200 py-3 overflow-hidden">
        <div className="flex items-center gap-12 animate-marquee whitespace-nowrap">
          {Array.from({ length: 15 }).map((_, i) => (
            <Typography
              key={i}
              level="xs"
              weight="bold"
              color="muted"
              className="flex items-center gap-2 font-mono"
            >
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
              ERROR 0x404: PAGE_NOT_FOUND_EXCEPTION
            </Typography>
          ))}
        </div>
      </div>
    </div>
  );
}
