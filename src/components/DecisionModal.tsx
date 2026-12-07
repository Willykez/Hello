'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, X, Calendar, AlertCircle, Zap, Target, Brain, Tag, DollarSign, Briefcase, Heart } from 'lucide-react';
import { Decision, DecisionCategory } from '@/lib/types';

interface DecisionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (decision: Decision) => void;
}

const CATEGORIES: { value: DecisionCategory; label: string; icon: React.ReactNode; color: string }[] = [
  { value: 'Product', label: 'Product', icon: <Tag className="h-4 w-4" />, color: 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400' },
  { value: 'Strategy', label: 'Strategy', icon: <Target className="h-4 w-4" />, color: 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-400' },
  { value: 'Finance', label: 'Finance', icon: <DollarSign className="h-4 w-4" />, color: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400' },
  { value: 'Career', label: 'Career', icon: <Briefcase className="h-4 w-4" />, color: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400' },
  { value: 'Personal', label: 'Personal', icon: <Heart className="h-4 w-4" />, color: 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400' },
];

function addMonthsISO(months: number): string {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  return date.toISOString().split('T')[0];
}

function getConfidenceDescriptor(value: number): string {
  if (value <= 55) return 'Barely better than a coin flip';
  if (value <= 68) return 'Slight directional edge';
  if (value <= 80) return 'Solid conviction with known risks';
  if (value <= 90) return 'High confidence; would be surprised if wrong';
  return 'Near certainty; reserve for rare cases';
}

export function DecisionModal({ isOpen, onClose, onCreate }: DecisionModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DecisionCategory>('Product');
  const [predictedOutcome, setPredictedOutcome] = useState('');
  const [reasoning, setReasoning] = useState('');
  const [confidence, setConfidence] = useState<number>(75);
  const [reviewDate, setReviewDate] = useState<string>(() => addMonthsISO(3));
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const formRef = useRef<HTMLFormElement>(null);

  // Focus first input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => formRef.current?.querySelector('input')?.focus(), 100);
    }
  }, [isOpen]);

  // Reset form on close
  useEffect(() => {
    if (!isOpen) {
      setTitle('');
      setPredictedOutcome('');
      setReasoning('');
      setConfidence(75);
      setReviewDate(addMonthsISO(3));
      setCategory('Product');
      setError(null);
      setTouched({});
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newTouched = { title: true, predictedOutcome: true, reasoning: true };
    setTouched(newTouched);

    if (!title.trim() || !predictedOutcome.trim() || !reasoning.trim()) {
      setError('Complete all fields before locking your prediction.');
      return;
    }

    const newDecision: Decision = {
      id: `dec-${crypto.randomUUID().slice(0, 8)}`,
      title: title.trim(),
      category,
      predictedOutcome: predictedOutcome.trim(),
      reasoning: reasoning.trim(),
      confidence,
      reviewDate,
      createdAt: new Date().toISOString(),
      reviewToken: crypto.randomUUID(),
    };

    onCreate(newDecision);
    onClose();
  };

  const handleClose = () => {
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
        onClick={handleClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 px-6 py-4">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900">
                <Lock className="h-4 w-4" />
              </span>
              <div>
                <h2 id="modal-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">Log & Lock Decision</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Prediction text and confidence become read-only once saved.
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-300 transition"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form ref={formRef} onSubmit={handleSubmit} className="space-y-5 p-6">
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

            {/* Decision Title */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Decision Summary
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, title: true }))}
                placeholder="e.g., Switch primary database host to Neon Postgres"
                className={`mt-1.5 w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 transition ${
                  touched.title && !title.trim()
                    ? 'border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-900/20'
                    : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                }`}
              />
            </div>

            {/* Category Pills */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Category
              </label>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategory(cat.value)}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      category === cat.value
                        ? `border-2 ${cat.color}`
                        : 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className={`rounded-full p-1 ${cat.color}`}>{cat.icon}</span>
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Falsifiable Outcome */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Falsifiable Outcome (Yes / No Criteria)
              </label>
              <input
                type="text"
                value={predictedOutcome}
                onChange={(e) => setPredictedOutcome(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, predictedOutcome: true }))}
                placeholder="e.g., Zero connection-pool timeouts and <$40/mo spend after 60 days"
                className={`mt-1.5 w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 transition ${
                  touched.predictedOutcome && !predictedOutcome.trim()
                    ? 'border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-900/20'
                    : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                }`}
              />
            </div>

            {/* Reasoning */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Key Assumptions & Reasoning
              </label>
              <textarea
                rows={3}
                value={reasoning}
                onChange={(e) => setReasoning(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, reasoning: true }))}
                placeholder="What evidence supports this? What could prove you wrong?"
                className={`mt-1.5 w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 transition resize-none ${
                  touched.reasoning && !reasoning.trim()
                    ? 'border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-900/20'
                    : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                }`}
              />
            </div>

            {/* Confidence Slider */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-4">
              <div className="flex items-baseline justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Confidence Level
                </label>
                <span className="font-mono text-2xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                  {confidence}%
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={99}
                step={1}
                value={confidence}
                onChange={(e) => setConfidence(Number(e.target.value))}
                className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 dark:bg-slate-700 accent-indigo-600"
              />
              <div className="mt-1.5 flex justify-between font-mono text-[11px] text-slate-400 dark:text-slate-500">
                <span>50% (Guess)</span>
                <span>75%</span>
                <span>99% (Certain)</span>
              </div>
              <motion.p
                key={confidence}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                {getConfidenceDescriptor(confidence)}
              </motion.p>
            </div>

            {/* Review Horizon */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Review Date (Email Trigger)
              </label>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                {[
                  { label: '+1 Month', months: 1 },
                  { label: '+3 Months', months: 3 },
                  { label: '+6 Months', months: 6 },
                  { label: '+1 Year', months: 12 },
                ].map((preset) => {
                  const presetDate = addMonthsISO(preset.months);
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setReviewDate(presetDate)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                        reviewDate === presetDate
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400'
                          : 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}

                <div className="relative ml-auto">
                  <Calendar className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                  <input
                    type="date"
                    value={reviewDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setReviewDate(e.target.value)}
                    className="rounded-lg border border-slate-300 dark:border-slate-600 py-1.5 pr-2.5 pl-8 font-mono text-xs text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 focus:border-indigo-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700 pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-lg border border-slate-200 dark:border-slate-600 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-slate-100 px-4 py-2 text-sm font-semibold text-white dark:text-slate-900 shadow-xs hover:bg-slate-800 dark:hover:bg-slate-200 transition"
              >
                <Lock className="h-3.5 w-3.5" />
                Lock Prediction
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}