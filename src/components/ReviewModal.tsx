'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Lock, X, AlertCircle } from 'lucide-react';
import { Decision, DecisionReview } from '@/lib/types';

interface ReviewModalProps {
  decision: Decision | null;
  onClose: () => void;
  onSubmitReview: (decisionId: string, review: DecisionReview) => void;
}

export function ReviewModal({ decision, onClose, onSubmitReview }: ReviewModalProps) {
  const [outcomeOccurred, setOutcomeOccurred] = useState<boolean | null>(null);
  const [reflection, setReflection] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Reset on close
  useEffect(() => {
    if (!decision) {
      setOutcomeOccurred(null);
      setReflection('');
      setError(null);
    }
  }, [decision]);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (outcomeOccurred === null) {
      setError('Please select whether the outcome occurred.');
      return;
    }

    onSubmitReview(decision!.id, {
      outcomeOccurred,
      reflection: reflection.trim() || 'No post-mortem note added.',
      reviewedAt: new Date().toISOString(),
    });
    setOutcomeOccurred(null);
    setReflection('');
    setError(null);
    onClose();
  };

  if (!decision) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 px-6 py-4">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              <h2 id="review-modal-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">Grade Locked Prediction</h2>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-300 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleConfirm} className="space-y-5 p-6">
            {/* Locked Thesis Snapshot */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{decision.category}</span>
                <span className="rounded-full bg-indigo-100 dark:bg-indigo-900/40 px-2.5 py-0.5 font-mono text-xs font-bold text-indigo-800 dark:text-indigo-300">
                  Stated: {decision.confidence}%
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">{decision.title}</p>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">"{decision.predictedOutcome}"</p>
              <p className="mt-2 border-t border-slate-200/80 dark:border-slate-700/80 pt-2 text-xs text-slate-500 dark:text-slate-400">
                Original reasoning: {decision.reasoning}
              </p>
            </motion.div>

            {/* Binary Outcome Selector */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
            >
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Did the predicted outcome occur?
              </label>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => { setOutcomeOccurred(true); setError(null); }}
                  className={`flex items-center justify-center gap-2 rounded-xl border-2 py-3 text-sm font-semibold transition ${
                    outcomeOccurred === true
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Yes (1)
                </button>

                <button
                  type="button"
                  onClick={() => { setOutcomeOccurred(false); setError(null); }}
                  className={`flex items-center justify-center gap-2 rounded-xl border-2 py-3 text-sm font-semibold transition ${
                    outcomeOccurred === false
                      ? 'border-rose-600 bg-rose-50 dark:bg-rose-900/40 text-rose-800 dark:text-rose-300'
                      : 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <XCircle className="h-4 w-4" />
                  No (0)
                </button>
              </div>
            </motion.div>

            {/* Post-Mortem Note */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Post-Mortem Reflection
              </label>
              <textarea
                rows={3}
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="What happened vs. what you expected? What signal did you miss?"
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-600 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 bg-white dark:bg-slate-900 resize-none"
              />
            </motion.div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/30 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-400"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}

            <div className="flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 dark:border-slate-600 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={outcomeOccurred === null}
                className="rounded-lg bg-slate-900 dark:bg-slate-100 px-4 py-2 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40 transition"
              >
                Save Outcome & Update Curve
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}