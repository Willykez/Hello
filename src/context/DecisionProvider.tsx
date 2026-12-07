'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Decision } from '@/lib/types';
import { INITIAL_DECISIONS } from '@/lib/mockData';

interface DecisionContextType {
  decisions: Decision[];
  addDecision: (decision: Decision) => void;
  updateDecision: (decisionId: string, review: Decision['review']) => void;
  getDecisionByToken: (token: string) => Decision | undefined;
}

const DecisionContext = createContext<DecisionContextType | undefined>(undefined);

export function DecisionProvider({ children }: { children: React.ReactNode }) {
  const [decisions, setDecisions] = useState<Decision[]>(INITIAL_DECISIONS);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate from localStorage on client
  useEffect(() => {
    const stored = localStorage.getItem('calibrate-decisions');
    if (stored) {
      try {
        setDecisions(JSON.parse(stored));
      } catch {
        // Keep initial decisions if parse fails
      }
    }
    setIsHydrated(true);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem('calibrate-decisions', JSON.stringify(decisions));
    }
  }, [decisions, isHydrated]);

  const addDecision = useCallback((decision: Decision) => {
    setDecisions((prev) => [decision, ...prev]);
  }, []);

  const updateDecision = useCallback((decisionId: string, review: Decision['review']) => {
    setDecisions((prev) =>
      prev.map((d) => (d.id === decisionId ? { ...d, review } : d))
    );
  }, []);

  const getDecisionByToken = useCallback((token: string) => {
    return decisions.find((d) => d.reviewToken === token);
  }, [decisions]);

  // Return initial decisions during SSR to avoid hydration mismatch
  const value = {
    decisions: isHydrated ? decisions : INITIAL_DECISIONS,
    addDecision,
    updateDecision,
    getDecisionByToken,
  };

  return (
    <DecisionContext.Provider value={value}>
      {children}
    </DecisionContext.Provider>
  );
}

export function useDecisions() {
  const context = useContext(DecisionContext);
  if (!context) {
    throw new Error('useDecisions must be used within a DecisionProvider');
  }
  return context;
}