'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, Calendar, Tag, Target, DollarSign, Briefcase, Heart, CheckCircle2, XCircle, ArrowUpRight, Copy, Check } from 'lucide-react';
import { Decision, DecisionCategory } from '@/lib/types';
import { getDecisionStatus, getDaysDelta } from '@/lib/calibration';

interface DecisionDetailModalProps {
  decision: Decision | null;
  onClose: () => void;
  onGradeClick: (decision: Decision) => void;
}

const CATEGORY_CONFIG: Record<DecisionCategory, { icon: React.ReactNode; color: string; bgColor: string }> = {
  Product: { icon: <Tag className="h-4 w-4" />, color: 'text-indigo-700 dark:text-indigo-400', bgColor: 'bg-indigo-100 dark:bg-indigo-900/40' },
  Strategy: { icon: <Target className="h-4 w-4" />, color: 'text-purple-700 dark:text-purple-400', bgColor: 'bg-purple-100 dark:bg-purple-900/40' },
  Finance: { icon: <DollarSign className="h-4 w-4" />, color: 'text-emerald-700 dark:text-emerald-400', bgColor: 'bg-emerald-100 dark:bg-emerald-900/40' },
  Career: { icon: <Briefcase className="h-4 w-4" />, color: 'text-blue-700 dark:text-blue-400', bgColor: 'bg-blue-100 dark:bg-blue-900/40' },
  Personal: { icon: <Heart className="h-4 w-4" />, color: 'text-rose-700 dark:text-rose-400', bgColor: 'bg-rose-100 dark:bg-rose-900/40' },
};

const STATUS_CONFIG = {
  due: { label: 'Due', color: 'text-amber-700 dark:text-amber-400', bgColor: 'bg-amber-100 dark:bg-amber-900/40', icon: Calendar },
  pending: { label: 'Locked', color: 'text-slate-600 dark:text-slate-400', bgColor: 'bg-slate-100 dark:bg-slate-800', icon: Lock },
  reviewed: { label: 'Resolved', color: 'text-emerald-700 dark:text-emerald-400', bgColor: 'bg-emerald-100 dark:bg-emerald-900/40', icon: CheckCircle2 },
} as const;

export function DecisionDetailModal({ decision, onClose, onGradeClick }: DecisionDetailModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (decision) {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleEscape);
      return () => window.removeEventListener('keydown', handleEscape);
    }
  }, [decision, onClose]);

  const copyReviewLink = () => {
    if (decision) {
      navigator.clipboard.writeText(`${window.location.origin}/review/${decision.reviewToken}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!decision) return null;

  const status = getDecisionStatus(decision);
  const daysDelta = getDaysDelta(decision.reviewDate);
  const catConfig = CATEGORY_CONFIG[decision.category];
  const statusConfig = STATUS_CONFIG[status];
  const StatusIcon = statusConfig.icon;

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
        aria-labelledby="detail-modal-title"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-700 px-6 py-4">
            <div className="flex items-center gap-3">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${catConfig.bgColor} ${catConfig.color}`}>
                {catConfig.icon}
              </span>
              <div>
                <h2 id="detail-modal-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">{decision.title}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {decision.category} • Locked {new Date(decision.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-300 transition"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Confidence & Status */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-4">
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="font-mono text-3xl font-bold text-indigo-600 dark:text-indigo-400">{decision.confidence}%</p>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Stated Confidence</p>
                </div>
                <div className="w-px h-10 bg-slate-200 dark:bg-slate-700" />
                <div className="text-center">
                  <p className="font-mono text-3xl font-bold text-slate-900 dark:text-slate-100">
                    {decision.review ? (decision.review.outcomeOccurred ? '1' : '0') : '?'}
                  </p>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Outcome</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${statusConfig.bgColor} ${statusConfig.color}`}>
                  <StatusIcon className="h-3.5 w-3.5" />
                  {statusConfig.label}
                </span>
                {status === 'due' && (
                  <span className="text-xs font-mono text-amber-700 dark:text-amber-400">
                    {daysDelta === 0 ? 'Due today' : `Overdue ${Math.abs(daysDelta)}d`}
                  </span>
                )}
                {status === 'pending' && (
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Due in {daysDelta}d
                  </span>
                )}
              </div>
            </div>

            {/* Predicted Outcome */}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Falsifiable Prediction</p>
              <div className="mt-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">"{decision.predictedOutcome}"</p>
              </div>
            </div>

            {/* Reasoning */}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Key Assumptions & Reasoning</p>
              <div className="mt-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
                <p className="text-sm text-slate-700 dark:text-slate-300">{decision.reasoning}</p>
              </div>
            </div>

            {/* Review Date */}
            <div className="flex items-center gap-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-4">
              <Calendar className="h-5 w-5 text-slate-400 dark:text-slate-500 shrink-0" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Review Date</p>
                <p className="font-mono text-sm text-slate-900 dark:text-slate-100">
                  {new Date(decision.reviewDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            </div>

            {/* Post-Mortem if Reviewed */}
            {decision.review && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3 border-t border-slate-100 dark:border-slate-700 pt-6"
              >
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    decision.review.outcomeOccurred
                      ? 'bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400'
                      : 'bg-rose-50 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400'
                  }`}>
                    {decision.review.outcomeOccurred ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Occurred
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" /> Missed
                      </>
                    )}
                  </span>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Reviewed {new Date(decision.review.reviewedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Post-Mortem Reflection</p>
                <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
                  <p className="text-sm text-slate-700 dark:text-slate-300">{decision.review.reflection}</p>
                </div>
              </motion.div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-700 pt-4">
              <button
                onClick={copyReviewLink}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-600 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
              >
                <Copy className="h-4 w-4" />
                {copied ? 'Copied!' : 'Copy Review Link'}
              </button>

              {!decision.review && (
                <button
                  onClick={() => { onGradeClick(decision); onClose(); }}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition focus-visible-ring ${
                    status === 'due'
                      ? 'bg-amber-500 text-white hover:bg-amber-600'
                      : 'border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  Grade Outcome
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}