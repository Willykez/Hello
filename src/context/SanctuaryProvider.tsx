'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { PrayerItem, JournalEntry, ReadingPlan } from '../lib/types';
import { INITIAL_PRAYERS, INITIAL_JOURNAL, READING_PLANS } from '../lib/mockData';

interface SanctuaryContextType {
  prayers: PrayerItem[];
  addPrayer: (title: string, category: PrayerItem['category'], description: string) => void;
  togglePrayerAnswered: (id: string) => void;
  deletePrayer: (id: string) => void;
  addPrayerUpdate: (id: string, note: string) => void;

  journal: JournalEntry[];
  addJournalEntry: (entry: Omit<JournalEntry, 'id'>) => void;
  deleteJournalEntry: (id: string) => void;

  activePlan: ReadingPlan | null;
  planProgress: { [planId: string]: number }; // current day index (0-based)
  startPlan: (planId: string) => void;
  advancePlanDay: (planId: string) => void;
  quitPlan: (planId: string) => void;

  theme: 'light' | 'dark' | 'serene';
  setTheme: (theme: 'light' | 'dark' | 'serene') => void;

  soundEnabled: boolean;
  toggleSound: () => void;
}

const SanctuaryContext = createContext<SanctuaryContextType | undefined>(undefined);

export function SanctuaryProvider({ children }: { children: React.ReactNode }) {
  const [prayers, setPrayers] = useState<PrayerItem[]>(() => {
    if (typeof window === 'undefined') return INITIAL_PRAYERS;
    const saved = localStorage.getItem('sanctuary_prayers');
    if (!saved) return INITIAL_PRAYERS;
    try {
      return JSON.parse(saved);
    } catch {
      return INITIAL_PRAYERS;
    }
  });

  const [journal, setJournal] = useState<JournalEntry[]>(() => {
    if (typeof window === 'undefined') return INITIAL_JOURNAL;
    const saved = localStorage.getItem('sanctuary_journal');
    if (!saved) return INITIAL_JOURNAL;
    try {
      return JSON.parse(saved);
    } catch {
      return INITIAL_JOURNAL;
    }
  });

  const [activePlanId, setActivePlanId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return 'plan-peace';
    return localStorage.getItem('sanctuary_active_plan') || 'plan-peace';
  });

  const [planProgress, setPlanProgress] = useState<{ [key: string]: number }>(() => {
    if (typeof window === 'undefined') return { 'plan-peace': 0 };
    const saved = localStorage.getItem('sanctuary_plan_progress');
    if (!saved) return { 'plan-peace': 0 };
    try {
      return JSON.parse(saved);
    } catch {
      return { 'plan-peace': 0 };
    }
  });

  const [theme, setThemeState] = useState<'light' | 'dark' | 'serene'>(() => {
    if (typeof window === 'undefined') return 'serene';
    return (localStorage.getItem('sanctuary_theme') as 'light' | 'dark' | 'serene') || 'serene';
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('sanctuary_sound') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('sanctuary_prayers', JSON.stringify(prayers));
  }, [prayers]);

  useEffect(() => {
    localStorage.setItem('sanctuary_journal', JSON.stringify(journal));
  }, [journal]);

  useEffect(() => {
    if (activePlanId) {
      localStorage.setItem('sanctuary_active_plan', activePlanId);
    } else {
      localStorage.removeItem('sanctuary_active_plan');
    }
  }, [activePlanId]);

  useEffect(() => {
    localStorage.setItem('sanctuary_plan_progress', JSON.stringify(planProgress));
  }, [planProgress]);

  useEffect(() => {
    localStorage.setItem('sanctuary_theme', theme);
    document.documentElement.classList.remove('light', 'dark', 'serene');
    document.documentElement.classList.add(theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('sanctuary_sound', String(soundEnabled));
  }, [soundEnabled]);

  const setTheme = (t: 'light' | 'dark' | 'serene') => setThemeState(t);
  const toggleSound = () => setSoundEnabled(!soundEnabled);

  const addPrayer = (title: string, category: PrayerItem['category'], description: string) => {
    const newPrayer: PrayerItem = {
      id: 'pr-' + Date.now(),
      title,
      category,
      description,
      isAnswered: false,
      createdAt: new Date().toISOString().split('T')[0],
      updates: []
    };
    setPrayers([newPrayer, ...prayers]);
  };

  const togglePrayerAnswered = (id: string) => {
    setPrayers(prayers.map(p => {
      if (p.id === id) {
        const nextAnswered = !p.isAnswered;
        return {
          ...p,
          isAnswered: nextAnswered,
          answeredAt: nextAnswered ? new Date().toISOString().split('T')[0] : undefined
        };
      }
      return p;
    }));
  };

  const deletePrayer = (id: string) => {
    setPrayers(prayers.filter(p => p.id !== id));
  };

  const addPrayerUpdate = (id: string, note: string) => {
    setPrayers(prayers.map(p => {
      if (p.id === id) {
        const newUpdate = {
          id: 'u-' + Date.now(),
          date: new Date().toISOString().split('T')[0],
          note
        };
        return { ...p, updates: [...p.updates, newUpdate] };
      }
      return p;
    }));
  };

  const addJournalEntry = (entry: Omit<JournalEntry, 'id'>) => {
    const newEntry: JournalEntry = {
      ...entry,
      id: 'j-' + Date.now()
    };
    setJournal([newEntry, ...journal]);
  };

  const deleteJournalEntry = (id: string) => {
    setJournal(journal.filter(j => j.id !== id));
  };

  const startPlan = (planId: string) => {
    setActivePlanId(planId);
    if (planProgress[planId] === undefined) {
      setPlanProgress({ ...planProgress, [planId]: 0 });
    }
  };

  const advancePlanDay = (planId: string) => {
    const plan = READING_PLANS.find(p => p.id === planId);
    if (!plan) return;
    const currentDay = planProgress[planId] || 0;
    if (currentDay + 1 < plan.durationDays) {
      setPlanProgress({ ...planProgress, [planId]: currentDay + 1 });
    } else {
      // Completed plan! Loop or stay at final
      setPlanProgress({ ...planProgress, [planId]: plan.durationDays - 1 });
    }
  };

  const quitPlan = (planId: string) => {
    if (activePlanId === planId) {
      setActivePlanId(null);
    }
  };

  const activePlan = READING_PLANS.find(p => p.id === activePlanId) || null;

  return (
    <SanctuaryContext.Provider value={{
      prayers,
      addPrayer,
      togglePrayerAnswered,
      deletePrayer,
      addPrayerUpdate,
      journal,
      addJournalEntry,
      deleteJournalEntry,
      activePlan,
      planProgress,
      startPlan,
      advancePlanDay,
      quitPlan,
      theme,
      setTheme,
      soundEnabled,
      toggleSound
    }}>
      {children}
    </SanctuaryContext.Provider>
  );
}

export function useSanctuary() {
  const context = useContext(SanctuaryContext);
  if (!context) throw new Error('useSanctuary must be used within a SanctuaryProvider');
  return context;
}
