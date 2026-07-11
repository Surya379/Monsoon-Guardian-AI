/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';

interface LoadingSkeletonProps {
  message?: string;
}

export function LoadingSkeleton({ message = 'Analyzing variables via Gemini...' }: LoadingSkeletonProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center max-w-lg mx-auto">
      <div className="relative w-24 h-24 mb-6">
        {/* Infinite swirling ripple rings mimicking Material 3 loading indicators */}
        <motion.div
          className="absolute inset-0 rounded-full border-4 border-emerald-500/20"
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute inset-2 rounded-full border-4 border-emerald-400/30 border-t-emerald-400"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
        />
        <div className="absolute inset-4 rounded-full bg-slate-900 flex items-center justify-center">
          <svg className="w-8 h-8 text-emerald-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 100-6 3 3 0 000 6z" />
          </svg>
        </div>
      </div>

      <h3 className="text-lg font-medium text-slate-100 mb-2">{message}</h3>
      <p className="text-sm text-slate-400 max-w-sm mb-6">
        Leveraging advanced Gemini 3.5 Flash modeling to compile emergency action plans, safety coordinates, and customized survival recommendations...
      </p>

      {/* Progressing line loader */}
      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
    </div>
  );
}

export function BlockSkeleton() {
  return (
    <div className="space-y-4 animate-pulse p-6 bg-slate-900/60 rounded-2xl border border-slate-800">
      <div className="h-6 bg-slate-800 rounded w-1/3"></div>
      <div className="h-4 bg-slate-800 rounded w-full"></div>
      <div className="h-4 bg-slate-800 rounded w-5/6"></div>
      <div className="h-4 bg-slate-800 rounded w-4/5"></div>
      <div className="space-y-2 pt-2">
        <div className="h-3 bg-slate-800 rounded w-1/2"></div>
        <div className="h-3 bg-slate-800 rounded w-1/3"></div>
      </div>
    </div>
  );
}
