'use client';

import React, { useEffect, useCallback } from 'react';
import { useTheme } from '@/context/ThemeProvider';
import { useSearch } from '@/context/SearchProvider';

export function KeyboardShortcuts() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { openSearch, closeSearch, isOpen: isSearchOpen } = useSearch();

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Ignore if typing in input/textarea
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
      // Allow Escape to close search even from inputs
      if (e.key === 'Escape' && isSearchOpen) {
        e.preventDefault();
        closeSearch();
      }
      return;
    }

    // Global shortcuts
    switch (true) {
      // Cmd/Ctrl + K - Open search
      case (e.metaKey || e.ctrlKey) && e.key === 'k':
        e.preventDefault();
        openSearch();
        break;

      // Cmd/Ctrl + Shift + D - Toggle dark mode
      case (e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 'D':
        e.preventDefault();
        const themes: ('light' | 'dark' | 'system')[] = ['light', 'dark', 'system'];
        const currentIndex = themes.indexOf(theme);
        const nextTheme = themes[(currentIndex + 1) % themes.length];
        setTheme(nextTheme);
        break;

      // N - New decision (when not in modal)
      case e.key === 'n' && !e.metaKey && !e.ctrlKey:
        e.preventDefault();
        // Dispatch custom event for new decision
        window.dispatchEvent(new CustomEvent('calibrate:new-decision'));
        break;

      // Escape - Close modals/search
      case e.key === 'Escape':
        if (isSearchOpen) {
          closeSearch();
        }
        break;

      // G - Grade next due decision
      case e.key === 'g' && !e.metaKey && !e.ctrlKey:
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('calibrate:grade-next'));
        break;

      // F - Toggle filter panel
      case e.key === 'f' && !e.metaKey && !e.ctrlKey:
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('calibrate:toggle-filters'));
        break;
    }
  }, [theme, setTheme, isSearchOpen, openSearch, closeSearch]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return null;
}

// Hook for components to listen to keyboard events
export function useKeyboardAction(action: string, handler: () => void) {
  useEffect(() => {
    const handleEvent = () => handler();
    window.addEventListener(`calibrate:${action}`, handleEvent);
    return () => window.removeEventListener(`calibrate:${action}`, handleEvent);
  }, [action, handler]);
}