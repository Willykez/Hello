'use client';

import React, { useState } from 'react';
import { Plus, BookOpen, Trash2, Calendar, Sparkles, Smile, Heart, Compass } from 'lucide-react';
import { useSanctuary } from '../context/SanctuaryProvider';
import { JournalEntry } from '../lib/types';

export function SoulJournal() {
  const { journal, addJournalEntry, deleteJournalEntry } = useSanctuary();
  const [isAdding, setIsAdding] = useState(false);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<JournalEntry['mood']>('Peaceful');
  const [verseRef, setVerseRef] = useState('');

  const moods: JournalEntry['mood'][] = ['Blessed', 'Peaceful', 'Reflective', 'Seeking', 'Joyful', 'Heavy'];

  const handleCreateEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    addJournalEntry({
      date: new Date().toISOString().split('T')[0],
      title,
      content,
      mood,
      verseRef: verseRef.trim() ? verseRef : undefined
    });
    setTitle('');
    setContent('');
    setVerseRef('');
    setIsAdding(false);
  };

  const getMoodEmoji = (m: JournalEntry['mood']) => {
    switch (m) {
      case 'Blessed': return '✨';
      case 'Peaceful': return '🌿';
      case 'Reflective': return '📖';
      case 'Seeking': return '🕊️';
      case 'Joyful': return '☀️';
      case 'Heavy': return '🌧️';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100">Soul Journal</h2>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">Record your spiritual walk, insights, and moments of divine grace</p>
        </div>

        <button
          onClick={() => setIsAdding(true)}
          className="px-4 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-700 text-white font-medium text-xs sm:text-sm shadow-sm transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Journal Entry
        </button>
      </div>

      {/* New Journal Modal / Drawer */}
      {isAdding && (
        <div className="rounded-3xl bg-white dark:bg-stone-900 border border-amber-200 dark:border-amber-900/60 p-6 shadow-md space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">New Journal Entry</h3>
            <button onClick={() => setIsAdding(false)} className="text-xs text-stone-400 hover:text-stone-600">Cancel</button>
          </div>

          <form onSubmit={handleCreateEntry} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-medium text-stone-600 dark:text-stone-400">Entry Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Quiet morning reflection..."
                  className="w-full rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50 p-2.5 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-stone-600 dark:text-stone-400">Soul Mood / State</label>
                <select
                  value={mood}
                  onChange={(e) => setMood(e.target.value as JournalEntry['mood'])}
                  className="w-full rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50 p-2.5 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {moods.map(m => (
                    <option key={m} value={m}>{getMoodEmoji(m)} {m}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-stone-600 dark:text-stone-400">Scripture Reference (Optional)</label>
              <input
                type="text"
                value={verseRef}
                onChange={(e) => setVerseRef(e.target.value)}
                placeholder="e.g. Psalm 23:1"
                className="w-full rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50 p-2.5 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-stone-600 dark:text-stone-400">Reflection Content</label>
              <textarea
                rows={5}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your prayers, insights, or gratitude notes..."
                className="w-full rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50 p-2.5 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-medium shadow-xs"
              >
                Save Entry
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Journal List */}
      <div className="space-y-4">
        {journal.length === 0 ? (
          <div className="py-12 text-center text-stone-400 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800">
            <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-30 text-amber-600" />
            <p className="font-serif text-base">Your journal is currently quiet.</p>
            <p className="text-xs text-stone-400 mt-1">Click "New Journal Entry" to record your first reflection.</p>
          </div>
        ) : (
          journal.map(entry => (
            <div
              key={entry.id}
              className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-6 sm:p-8 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[10px] font-medium">
                      {getMoodEmoji(entry.mood)} {entry.mood}
                    </span>
                    <span className="text-xs text-stone-400">• {entry.date}</span>
                    {entry.verseRef && (
                      <span className="text-xs text-amber-700 dark:text-amber-400 font-serif italic">
                        ({entry.verseRef})
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100">{entry.title}</h3>
                </div>

                <button
                  onClick={() => deleteJournalEntry(entry.id)}
                  title="Delete entry"
                  className="p-2 rounded-xl text-stone-400 hover:text-red-600 bg-stone-100 dark:bg-stone-800 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <p className="font-serif text-stone-700 dark:text-stone-300 text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                {entry.content}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
