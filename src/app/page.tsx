'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Compass, Sun, Moon, Monitor, Filter, ChevronDown, ChevronUp, Search, Sparkles } from 'lucide-react';
import { Decision, DecisionCategory, DecisionReview, DecisionStatus } from '@/lib/types';
import { computeCalibrationMetrics, getDecisionStatus } from '@/lib/calibration';
import { CalibrationChart } from '@/components/CalibrationChart';
import { DecisionCard } from '@/components/DecisionCard';
import { DecisionModal } from '@/components/DecisionModal';
import { ReviewModal } from '@/components/ReviewModal';
import { DecisionDetailModal } from '@/components/DecisionDetailModal';
import { SearchModal } from '@/components/SearchModal';
import { useTheme } from '@/context/ThemeProvider';
import { useKeyboardAction } from '@/components/KeyboardShortcuts';
import { useDecisions } from '@/context/DecisionProvider';

type FilterTab = 'all' | DecisionStatus;

const CATEGORIES: (DecisionCategory | 'All')[] = ['All', 'Product', 'Strategy', 'Finance', 'Career', 'Personal'];

export default function DashboardPage() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { decisions, addDecision, updateDecision } = useDecisions();
  const [statusFilter, setStatusFilter] = useState<FilterTab>('all');
  const [categoryFilter, setCategoryFilter] = useState<DecisionCategory | 'All'>('All');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [gradingDecision, setGradingDecision] = useState<Decision | null>(null);
  const [selectedDecision, setSelectedDecision] = useState<Decision | null>(null);
  const [showFilters, setShowFilters] = useState(true);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'confidence' | 'due'>('newest');

  const metrics = useMemo(() => computeCalibrationMetrics(decisions), [decisions]);

  const filteredDecisions = useMemo(() => {
    let result = decisions.filter((d) => {
      if (statusFilter !== 'all' && getDecisionStatus(d) !== statusFilter) return false;
      if (categoryFilter !== 'All' && d.category !== categoryFilter) return false;
      return true;
    });

    switch (sortOrder) {
      case 'oldest':
        result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        break;
      case 'confidence':
        result.sort((a, b) => b.confidence - a.confidence);
        break;
      case 'due':
        result.sort((a, b) => new Date(a.reviewDate).getTime() - new Date(b.reviewDate).getTime());
        break;
      default: // newest
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return result;
  }, [decisions, statusFilter, categoryFilter, sortOrder]);

  const handleCreateDecision = useCallback((newDecision: Decision) => {
    addDecision(newDecision);
  }, [addDecision]);

  const handleSubmitReview = useCallback((decisionId: string, review: DecisionReview) => {
    updateDecision(decisionId, review);
  }, [updateDecision]);

  const handleOpenDecision = useCallback((decision: Decision) => {
    setSelectedDecision(decision);
  }, []);

  const handleNewDecision = useCallback(() => {
    setIsCreateOpen(true);
  }, []);

  const handleGradeNext = useCallback(() => {
    const dueDecisions = decisions
      .filter((d) => getDecisionStatus(d) === 'due' && !d.review)
      .sort((a, b) => new Date(a.reviewDate).getTime() - new Date(b.reviewDate).getTime());
    if (dueDecisions.length > 0) {
      setGradingDecision(dueDecisions[0]);
    }
  }, [decisions]);

  const handleToggleFilters = useCallback(() => {
    setShowFilters((prev) => !prev);
  }, []);

  // Keyboard shortcuts
  useKeyboardAction('new-decision', handleNewDecision);
  useKeyboardAction('grade-next', handleGradeNext);
  useKeyboardAction('toggle-filters', handleToggleFilters);

  // Status counts for tabs
  const statusCounts = useMemo(() => ({
    all: decisions.length,
    due: metrics.dueCount,
    pending: metrics.pendingCount,
    reviewed: metrics.resolvedCount,
  }), [decisions.length, metrics]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-50 transition-colors duration-200">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900">
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-50">Calibrate</span>
              <span className="ml-2 hidden rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400 sm:inline">
                DECISION LEDGER
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <button
              onClick={() => {
                const themes: ('light' | 'dark' | 'system')[] = ['light', 'dark', 'system'];
                const currentIndex = themes.indexOf(theme);
                setTheme(themes[(currentIndex + 1) % themes.length]);
              }}
              className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              aria-label={`Theme: ${theme}. Click to cycle.`}
            >
              {theme === 'dark' && <Moon className="h-5 w-5" />}
              {theme === 'light' && <Sun className="h-5 w-5" />}
              {theme === 'system' && <Monitor className="h-5 w-5" />}
            </button>

            {/* New Decision Button */}
            <button
              onClick={handleNewDecision}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 px-3.5 py-2 text-xs font-semibold text-white dark:text-slate-900 shadow-xs transition hover:bg-slate-800 dark:hover:bg-slate-200 focus-visible-ring"
            >
              <Plus className="h-4 w-4" />
              Log Decision
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
        {/* Calibration Curve & Brier Score */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <CalibrationChart metrics={metrics} />
        </motion.div>

        {/* Decision Log Section */}
        <section className="space-y-4">
          {/* Filter Bar */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* Status Filter Tabs */}
                  <div className="flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-1">
                    {[
                      { id: 'all', label: `All (${statusCounts.all})` },
                      { id: 'due', label: `Due (${statusCounts.due})` },
                      { id: 'pending', label: `Locked (${statusCounts.pending})` },
                      { id: 'reviewed', label: `Resolved (${statusCounts.reviewed})` },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setStatusFilter(tab.id as FilterTab)}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                          statusFilter === tab.id
                            ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-50'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Category Dropdown & Sort */}
                  <div className="flex items-center gap-2">
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value as DecisionCategory | 'All')}
                      className="rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 focus:border-indigo-600 focus:outline-none focus-visible-ring"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat === 'All' ? 'All Categories' : cat}</option>
                      ))}
                    </select>

                    <select
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value as typeof sortOrder)}
                      className="rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 focus:border-indigo-600 focus:outline-none focus-visible-ring"
                    >
                      <option value="newest">Newest First</option>
                      <option value="oldest">Oldest First</option>
                      <option value="confidence">Highest Confidence</option>
                      <option value="due">Soonest Due</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Toggle Filters Button (when hidden) */}
          {!showFilters && (
            <button
              onClick={handleToggleFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
            >
              <Filter className="h-3.5 w-3.5" />
              Show Filters
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Decision Feed */}
          <AnimatePresence mode="popLayout">
            {filteredDecisions.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-dashed border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 py-12 text-center"
              >
                <Sparkles className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
                <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">No decisions match this filter.</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Log a new prediction or switch filter tabs above.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid gap-4"
              >
                {filteredDecisions.map((decision, index) => (
                  <motion.div
                    key={decision.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.03, duration: 0.3 }}
                  >
                    <DecisionCard
                      decision={decision}
                      onGradeClick={(dec) => setGradingDecision(dec)}
                      onClick={() => handleOpenDecision(decision)}
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* Modals */}
      <DecisionModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreate={handleCreateDecision}
      />

      <ReviewModal
        decision={gradingDecision}
        onClose={() => setGradingDecision(null)}
        onSubmitReview={handleSubmitReview}
      />

      <DecisionDetailModal
        decision={selectedDecision}
        onClose={() => setSelectedDecision(null)}
        onGradeClick={(dec) => { setSelectedDecision(null); setGradingDecision(dec); }}
      />

      <SearchModal
        decisions={decisions}
        onOpenDecision={handleOpenDecision}
        onNewDecision={handleNewDecision}
        onGradeNext={handleGradeNext}
        onToggleFilters={handleToggleFilters}
      />
    </div>
  );
}