'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, CheckCircle2, XCircle, ArrowLeft, Compass, AlertCircle } from 'lucide-react';
import { useDecisions } from '@/context/DecisionProvider';

export function generateStaticParams() {
  return [
    { token: 'tok-edge-85' },
    { token: 'tok-pricing-80' },
    { token: 'tok-sync-72' },
    { token: 'tok-focus-92' },
    { token: 'tok-vendor-due' },
    { token: 'tok-tbills-94' },
    { token: 'tok-design-68' },
    { token: 'tok-tiktok-55' },
  ];
}

export default function TokenizedReviewPage() {
  const params = useParams<{ token: string }>();
  const { getDecisionByToken, updateDecision } = useDecisions();
  const token = params.token;

  const [decision, setDecision] = useState<ReturnType<typeof getDecisionByToken> | null>(null);
  const [outcomeOccurred, setOutcomeOccurred] = useState<boolean | null>(null);
  const [reflection, setReflection] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Wait for client-side hydration and get decision
  useEffect(() => {
    const d = getDecisionByToken(token);
    setDecision(d);
    if (d?.review) {
      setOutcomeOccurred(d.review.outcomeOccurred);
      setReflection(d.review.reflection);
      setSubmitted(true);
    }
    setIsLoading(false);
  }, [token, getDecisionByToken]);

  // Single-prediction Brier impact preview
  const singleBrier =
    outcomeOccurred !== null && decision
      ? Math.pow(decision.confidence / 100 - (outcomeOccurred ? 1 : 0), 2).toFixed(3)
      : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!decision) return;
    if (outcomeOccurred === null) {
      setError('Please select whether the outcome occurred.');
      return;
    }
    updateDecision(decision.id, {
      outcomeOccurred,
      reflection: reflection.trim() || 'No post-mortem note added.',
      reviewedAt: new Date().toISOString(),
    });
    setSubmitted(true);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-900 px-4 py-12">
        <div className="w-full max-w-lg">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm sm:p-8"
          >
            <div className="flex items-center gap-3">
              <div className="animate-pulse h-8 w-8 rounded-lg bg-slate-200 dark:bg-slate-700" />
              <div className="flex-1 space-y-2">
                <div className="animate-pulse h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
                <div className="animate-pulse h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-700" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  if (!decision) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 px-4 py-12">
        <div className="w-full max-w-lg">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm sm:p-8 text-center"
          >
            <AlertCircle className="mx-auto h-12 w-12 text-rose-500" />
            <h1 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">Invalid Review Link</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              This review token could not be found. The decision may have been deleted or the link is incorrect.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 px-4 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dashboard
            </Link>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Brand Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center justify-between"
        >
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900">
              <Compass className="h-4 w-4" />
            </span>
            Calibrate
          </Link>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/70 dark:bg-slate-700/70 px-2.5 py-1 font-mono text-[11px] text-slate-600 dark:text-slate-400">
            <Lock className="h-3 w-3" /> Tokenized Review
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm sm:p-8"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Locked on {new Date(decision.createdAt).toLocaleDateString()}
              </p>
              <h1 className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">{decision.title}</h1>
            </div>
            <span className="rounded-full bg-indigo-50 dark:bg-indigo-900/40 px-3 py-1 font-mono text-sm font-bold text-indigo-700 dark:text-indigo-400">
              {decision.confidence}%
            </span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mt-4 space-y-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 p-4"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Falsifiable Prediction
              </p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-slate-100">{decision.predictedOutcome}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Original Reasoning
              </p>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{decision.reasoning}</p>
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div
                key="submitted"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-6 space-y-4 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-900/20 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-emerald-900 dark:text-emerald-300">Outcome Recorded</span>
                  {singleBrier && (
                    <span className="rounded bg-white dark:bg-slate-800 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Entry Brier: {singleBrier}
                    </span>
                  )}
                </div>
                <p className="text-xs text-emerald-800 dark:text-emerald-400">
                  Graded as <strong>{outcomeOccurred ? 'Occurred (1)' : 'Missed (0)'}</strong> against
                  your {decision.confidence}% forecast.
                </p>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 px-4 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 transition"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  View Updated Calibration Curve
                </Link>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                onSubmit={handleSubmit}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-6 space-y-5"
              >
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Did this happen?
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
                      Yes, it occurred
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
                      No, it missed
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    What did you learn?
                  </label>
                  <textarea
                    rows={3}
                    value={reflection}
                    onChange={(e) => setReflection(e.target.value)}
                    placeholder="Capture the key takeaway while it is fresh..."
                    className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-600 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 bg-white dark:bg-slate-900 resize-none"
                  />
                </div>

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

                <button
                  type="submit"
                  disabled={outcomeOccurred === null}
                  className="w-full rounded-xl bg-slate-900 dark:bg-slate-100 py-2.5 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40 transition"
                >
                  Submit Grade
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}