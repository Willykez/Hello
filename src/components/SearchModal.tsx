'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Command, Calendar, Tag, Target, Zap, DollarSign, Briefcase, Heart } from 'lucide-react';
import { useSearch } from '@/context/SearchProvider';
import { Decision, DecisionCategory, DecisionStatus } from '@/lib/types';
import { getDecisionStatus, getDaysDelta } from '@/lib/calibration';

interface SearchModalProps {
  decisions: Decision[];
  onOpenDecision: (decision: Decision) => void;
  onNewDecision: () => void;
  onGradeNext: () => void;
  onToggleFilters: () => void;
}

const CATEGORY_ICONS: Record<DecisionCategory, React.ReactNode> = {
  Product: <Tag className="h-3.5 w-3.5" />,
  Strategy: <Target className="h-3.5 w-3.5" />,
  Finance: <DollarSign className="h-3.5 w-3.5" />,
  Career: <Briefcase className="h-3.5 w-3.5" />,
  Personal: <Heart className="h-3.5 w-3.5" />,
};

const STATUS_COLORS: Record<DecisionStatus, string> = {
  due: 'text-amber-600 dark:text-amber-400',
  pending: 'text-slate-500 dark:text-slate-400',
  reviewed: 'text-emerald-600 dark:text-emerald-400',
};

const STATUS_BG: Record<DecisionStatus, string> = {
  due: 'bg-amber-100 dark:bg-amber-900/30',
  pending: 'bg-slate-100 dark:bg-slate-800',
  reviewed: 'bg-emerald-100 dark:bg-emerald-900/30',
};

const STATUS_LABELS: Record<DecisionStatus, string> = {
  due: 'Due',
  pending: 'Locked',
  reviewed: 'Resolved',
};

export function SearchModal({ decisions, onOpenDecision, onNewDecision, onGradeNext, onToggleFilters }: SearchModalProps) {
  const { isOpen, closeSearch } = useSearch();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const filteredDecisions = useMemo(() => {
    if (!query.trim()) return decisions;
    const q = query.toLowerCase();
    return decisions.filter((d) =>
      d.title.toLowerCase().includes(q) ||
      d.predictedOutcome.toLowerCase().includes(q) ||
      d.reasoning.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q)
    );
  }, [decisions, query]);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Scroll selected item into view
  useEffect(() => {
    if (!isOpen) return;
    const item = listRef.current?.querySelector(`[data-index="${selectedIndex}"]`);
    item?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex, isOpen]);

  const actions = [
    { id: 'new', label: 'New Decision', description: 'Log and lock a prediction', icon: <Zap className="h-4 w-4" />, shortcut: 'N' },
    { id: 'grade', label: 'Grade Next Due', description: 'Review the most overdue decision', icon: <Target className="h-4 w-4" />, shortcut: 'G' },
    { id: 'filters', label: 'Toggle Filters', description: 'Show/hide filter panel', icon: <Tag className="h-4 w-4" />, shortcut: 'F' },
  ];
  const visibleActions = query.trim() === '' ? actions : [];
  const totalItems = visibleActions.length + filteredDecisions.length;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'Escape':
        closeSearch();
        break;
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, Math.max(0, totalItems - 1)));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex < visibleActions.length) {
          const action = visibleActions[selectedIndex];
          if (action.id === 'new') onNewDecision();
          else if (action.id === 'grade') onGradeNext();
          else if (action.id === 'filters') onToggleFilters();
          closeSearch();
        } else {
          const decision = filteredDecisions[selectedIndex - visibleActions.length];
          if (decision) {
            onOpenDecision(decision);
            closeSearch();
          }
        }
        break;
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4"
        onClick={closeSearch}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />

        {/* Search Panel */}
        <motion.div
          className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-2xl overflow-hidden"
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Input */}
          <div className="relative p-4 border-b border-slate-200 dark:border-slate-700">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
                onKeyDown={handleKeyDown}
                placeholder="Search decisions, or choose an action..."
                className="w-full pl-10 pr-12 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-base text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                autoComplete="off"
                spellCheck={false}
              />
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 rounded bg-slate-100 dark:bg-slate-700 px-2 py-0.5 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                <Command className="h-3 w-3" /> K
              </kbd>
            </div>
          </div>

          {/* Results */}
          <div ref={listRef} className="max-h-[60vh] overflow-y-auto">
            {/* Actions Section */}
            {query.trim() === '' && (
              <div className="p-2">
                <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Actions</p>
                {actions.map((action, idx) => (
                  <button
                    key={action.id}
                    onClick={() => {
                      if (action.id === 'new') onNewDecision();
                      else if (action.id === 'grade') onGradeNext();
                      else if (action.id === 'filters') onToggleFilters();
                      closeSearch();
                    }}
                    className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                      selectedIndex === idx
                        ? 'bg-indigo-50 dark:bg-indigo-900/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                    data-index={idx}
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400">
                      {action.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">{action.label}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{action.description}</p>
                    </div>
                    <kbd className="rounded bg-slate-100 dark:bg-slate-700 px-2 py-0.5 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                      {action.shortcut}
                    </kbd>
                  </button>
                ))}
              </div>
            )}

            {/* Decisions Section */}
            {filteredDecisions.length > 0 && (
              <div className="p-2">
                <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Decisions ({filteredDecisions.length})
                </p>
                {filteredDecisions.map((decision, idx) => {
                  const status = getDecisionStatus(decision);
                  const daysDelta = getDaysDelta(decision.reviewDate);
                  const actionIndex = visibleActions.length + idx;
                  return (
                    <button
                      key={decision.id}
                      onClick={() => { onOpenDecision(decision); closeSearch(); }}
                      className={`w-full flex items-start gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                        selectedIndex === actionIndex
                          ? 'bg-indigo-50 dark:bg-indigo-900/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                      data-index={actionIndex}
                    >
                      <span className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 ${STATUS_BG[status]}`}>
                        <span className={STATUS_COLORS[status]}>{CATEGORY_ICONS[decision.category]}</span>
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">{decision.title}</p>
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${STATUS_COLORS[status]} bg-opacity-10`}>
                            {STATUS_LABELS[status]}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">{decision.predictedOutcome}</p>
                        <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
                          <span className="font-mono text-indigo-600 dark:text-indigo-400">{decision.confidence}%</span>
                          <span className="flex items-center gap-0.5">
                            <Calendar className="h-3 w-3" />
                            {daysDelta <= 0 ? `Due ${Math.abs(daysDelta)}d ago` : `Due in ${daysDelta}d`}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* No Results */}
            {query.trim() !== '' && filteredDecisions.length === 0 && (
              <div className="px-4 py-8 text-center">
                <Search className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">No decisions match "{query}"</p>
                <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">Try a different search or create a new decision</p>
              </div>
            )}
          </div>

          {/* Footer Hint */}
          <div className="border-t border-slate-200 dark:border-slate-700 px-4 py-2.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
              <span>↑ ↓ Navigate • Enter Select • Esc Close</span>
              <kbd className="rounded bg-slate-100 dark:bg-slate-700 px-2 py-0.5 font-mono">
                ⌘K
              </kbd>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}