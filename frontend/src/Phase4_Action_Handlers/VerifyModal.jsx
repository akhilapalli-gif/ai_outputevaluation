import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, CheckCircle2, AlertTriangle, ExternalLink, Terminal } from 'lucide-react';
import { cn } from '../Phase2_State_Management/utils';

export function VerifyModal({ isOpen, onClose, claimText }) {
  const [status, setStatus] = useState('idle'); // idle, searching, complete

  useEffect(() => {
    if (isOpen) {
      setStatus('searching');
      const timer = setTimeout(() => {
        setStatus('complete');
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isOpen, claimText]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 dark:bg-black/60 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-xl bg-white dark:bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden font-sans"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-gray-50 dark:bg-white/5">
            <h3 className="text-[15px] font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
              <Search className="w-5 h-5 text-blue-500" />
              Verify Action
            </h3>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 transition-colors hover:text-gray-700 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 rounded-md"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-6">
            <div>
              <p className="text-[11px] font-bold tracking-widest text-gray-400 uppercase mb-2">Target Claim</p>
              <div className="p-4 bg-gray-50 dark:bg-white/5 border border-border rounded-xl text-sm text-gray-800 dark:text-gray-200 font-medium">
                "{claimText}"
              </div>
            </div>

            {/* Mock Verification Process */}
            <div className="bg-gray-100 dark:bg-black/50 rounded-xl border border-border p-5 font-mono text-[13px] text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-2 mb-4">
                <Terminal className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                <span>Running context verification...</span>
              </div>
              
              {status === 'searching' && (
                <div className="flex items-center gap-3 text-blue-600 dark:text-blue-400 animate-pulse">
                  <div className="w-2 h-2 rounded-full bg-blue-500" />
                  Querying documentation sources...
                </div>
              )}

              {status === 'complete' && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-3"
                >
                  <div className="text-gray-500">&gt; Found 3 relevant sources in context</div>
                  <div className="text-gray-500">&gt; Cross-referencing claim semantics...</div>
                  <div className="flex items-start gap-3 mt-5 text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-400/10 p-4 rounded-xl border border-green-200 dark:border-green-400/20 shadow-sm">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-green-500" />
                    <div>
                      <span className="font-bold font-sans">Context Match Found</span>
                      <p className="text-green-800/80 dark:text-gray-300 mt-1 font-sans text-sm leading-relaxed">The claim aligns with the standard implementation patterns in the referenced library documentation.</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-border bg-gray-50 dark:bg-white/5 flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-gray-600 dark:text-gray-300 transition-colors hover:text-gray-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 rounded-lg"
            >
              Close
            </button>
            <button
              onClick={onClose}
              disabled={status !== 'complete'}
              className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              Acknowledge
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
