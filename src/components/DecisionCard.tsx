'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Lock, CheckCircle2, XCircle, Clock, ArrowUpRight, ExternalLink, ChevronRight } from 'lucide-react';
import { Decision } from '@/lib/types';
import { getDaysDelta, getDecisionStatus } from '@/lib/calibration';

interface DecisionCardProps {
  decision: Decision;
  onGradeClick: (decision: Decision) => void;
  onClick?: (decision: Decision) => void;
}

const STATUS_COLORS = {
  due: 'border-amber-300 dark:border-amber-700 ring-2 ring-amber-500/10 dark:ring-amber-500/20',
  pending: 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600',
  reviewed: 'border-emerald-200 dark:border-emerald-800',
} as const;

const STATUS_BG = {
  due: 'bg-amber-50 dark:bg-amber-900/20',
  pending: 'bg-white dark:bg-slate-800',
  reviewed: 'bg-emerald-50 dark:bg-emerald-900/20',
} as const;

export function DecisionCard({ decision, onGradeClick, onClick }: DecisionCardProps) {
  const status = getDecisionStatus(decision);
  const daysDelta = getDaysDelta(decision.reviewDate);
  const isReviewed = status === 'reviewed';

  return (
    <motion.article
      className={`rounded-xl border transition-all duration-200 ${
        STATUS_COLORS[status]
      } ${onClick ? 'cursor-pointer' : ''}`}
      whileHover={{ y: -2, boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)' }}
      onClick={onClick ? () => onClick(decision) : undefined}
      style={{ willChange: 'transform, box-shadow' }}
    >
      {/* Top Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
            {decision.category}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-400 dark:text-slate-500">
            <Lock className="h-3 w-3" />
            Locked {new Date(decision.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Stated Confidence Pill */}
          <span className="rounded-full border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-900/40 px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-indigo-700 dark:text-indigo-400">
            {decision.confidence}% sure
          </span>

          {/* Status Pill */}
          {isReviewed && decision.review && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                decision.review.outcomeOccurred
                  ? 'bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400'
                  : 'bg-rose-50 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400'
              }`}
            >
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
          )}

          {status === 'due' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-900/40 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
              <Clock className="h-3.5 w-3.5" />
              {daysDelta === 0 ? 'Due today' : `Overdue ${Math.abs(daysDelta)}d`}
            </span>
          )}

          {status === 'pending' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 font-mono text-xs text-slate-600 dark:text-slate-400">
              <Clock className="h-3 w-3" />
              Due in {daysDelta}d
            </span>
          )}
        </div>
      </div>

      {/* Main Content */}
      <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">{decision.title}</h3>

      <div className="mt-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 px-3.5 py-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Predicted Outcome
        </p>
        <p className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-200">{decision.predictedOutcome}</p>
      </div>

      <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{decision.reasoning}</p>

      {/* Post-Mortem Reflection if Reviewed */}
      {decision.review && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-4 border-t border-slate-100 dark:border-slate-700 pt-3 overflow-hidden"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Post-Mortem Reflection
          </p>
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{decision.review.reflection}</p>
          <p className="mt-2 text-[11px] font-mono text-slate-400 dark:text-slate-500">
            Reviewed {new Date(decision.review.reviewedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        </motion.div>
      )}

      {/* Action Footer for Unreviewed Decisions */}
      {!decision.review && (
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-700 pt-3">
          <Link
            href={`/review/${decision.reviewToken}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition"
            onClick={(e) => e.stopPropagation()}
          >
            Open email review link
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            onClick={(e) => { e.stopPropagation(); onGradeClick(decision); }}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition focus-visible-ring ${
              status === 'due'
                ? 'bg-amber-500 text-white hover:bg-amber-600'
                : 'border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            Grade Outcome
          </button>
        </div>
      )}

      {/* Click hint for reviewed decisions */}
      {decision.review && onClick && (
        <div className="mt-3 flex items-center justify-end">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
            <ChevronRight className="h-3 w-3" />
            Click to view details
          </span>
        </div>
      )}
    </motion.article>
  );
}