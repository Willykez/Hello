'use client';

import React, { useState } from 'react';
import { Plus, CheckCircle2, Heart, Trash2, MessageSquarePlus, Search } from 'lucide-react';
import { useSanctuary } from '../context/SanctuaryProvider';
import { PrayerItem } from '../lib/types';

export function PrayerJournal() {
  const { prayers, addPrayer, togglePrayerAnswered, deletePrayer, addPrayerUpdate } = useSanctuary();
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [showAnswered, setShowAnswered] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PrayerItem['category']>('Personal');
  const [description, setDescription] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const [updateModalPrayerId, setUpdateModalPrayerId] = useState<string | null>(null);
  const [updateNote, setUpdateNote] = useState('');

  const categories = ['All', 'Personal', 'Health', 'Family', 'Gratitude', 'Community', 'Guidance'];

  const filteredPrayers = prayers.filter(p => {
    if (filterCategory !== 'All' && p.category !== filterCategory) return false;
    if (!showAnswered && p.isAnswered) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = p.title.toLowerCase().includes(q);
      const matchDesc = p.description.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc) return false;
    }
    return true;
  });

  const handleCreatePrayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    addPrayer(title, category, description);
    setTitle('');
    setDescription('');
    setIsAdding(false);
  };

  const handleAddUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateModalPrayerId || !updateNote.trim()) return;
    addPrayerUpdate(updateModalPrayerId, updateNote);
    setUpdateModalPrayerId(null);
    setUpdateNote('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100">Prayer Sanctuary</h2>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">Pour out your heart, record answered prayers, and track daily grace</p>
        </div>

        <button
          onClick={() => setIsAdding(true)}
          className="px-4 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-700 text-white font-medium text-xs sm:text-sm shadow-sm transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Prayer Request
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                filterCategory === cat
                  ? 'bg-amber-700 text-white shadow-xs'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-3">
          <div className="relative flex-1 md:w-48">
            <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search prayers..."
              className="w-full rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50 pl-8 pr-3 py-1.5 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <label className="flex items-center space-x-2 text-xs text-stone-600 dark:text-stone-300 cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={showAnswered}
              onChange={(e) => setShowAnswered(e.target.checked)}
              className="rounded border-stone-300 text-amber-600 focus:ring-amber-500"
            />
            <span>Show Answered</span>
          </label>
        </div>
      </div>

      {/* New Prayer Modal / Form Drawer */}
      {isAdding && (
        <div className="rounded-3xl bg-white dark:bg-stone-900 border border-amber-200 dark:border-amber-900/60 p-6 shadow-md space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">Add New Prayer Request</h3>
            <button onClick={() => setIsAdding(false)} className="text-xs text-stone-400 hover:text-stone-600">Cancel</button>
          </div>

          <form onSubmit={handleCreatePrayer} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-medium text-stone-600 dark:text-stone-400">Prayer Title / Intention</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Guidance for family decision..."
                  className="w-full rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50 p-2.5 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-stone-600 dark:text-stone-400">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PrayerItem['category'])}
                  className="w-full rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50 p-2.5 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="Personal">Personal</option>
                  <option value="Health">Health</option>
                  <option value="Family">Family</option>
                  <option value="Gratitude">Gratitude</option>
                  <option value="Community">Community</option>
                  <option value="Guidance">Guidance</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-stone-600 dark:text-stone-400">Details / Journal Note</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write specific details or scripture promises..."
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
                Save Prayer Request
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Update Modal */}
      {updateModalPrayerId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-6 shadow-xl space-y-4">
            <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">Add Answer / Update Note</h3>
            <form onSubmit={handleAddUpdateSubmit} className="space-y-4">
              <textarea
                rows={3}
                required
                value={updateNote}
                onChange={(e) => setUpdateNote(e.target.value)}
                placeholder="How did God move or provide in this situation?"
                className="w-full rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50 p-3 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
              />
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setUpdateModalPrayerId(null)}
                  className="px-4 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-700 text-white text-xs font-medium"
                >
                  Add Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Prayers List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredPrayers.length === 0 ? (
          <div className="col-span-full py-12 text-center text-stone-400 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800">
            <Heart className="w-10 h-10 mx-auto mb-2 opacity-30 text-amber-600" />
            <p className="font-serif text-base">No prayer requests found in this view.</p>
            <p className="text-xs text-stone-400 mt-1">Click "New Prayer Request" to add one.</p>
          </div>
        ) : (
          filteredPrayers.map(p => (
            <div
              key={p.id}
              className={`rounded-3xl p-6 border transition space-y-4 flex flex-col justify-between ${
                p.isAnswered
                  ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50'
                  : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 shadow-xs'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-[10px] font-medium">
                      {p.category}
                    </span>
                    {p.isAnswered && (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-[10px] font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Answered
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => togglePrayerAnswered(p.id)}
                      title={p.isAnswered ? "Mark active" : "Mark answered"}
                      className={`p-1.5 rounded-lg transition ${
                        p.isAnswered
                          ? 'text-emerald-600 bg-emerald-100 dark:bg-emerald-950'
                          : 'text-stone-400 hover:text-emerald-600 bg-stone-100 dark:bg-stone-800'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deletePrayer(p.id)}
                      title="Delete prayer"
                      className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 bg-stone-100 dark:bg-stone-800 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                    {p.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                    {p.description}
                  </p>
                </div>

                {/* Updates History */}
                {p.updates.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-stone-800">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">Updates & Answers</span>
                    {p.updates.map(u => (
                      <div key={u.id} className="text-xs p-2.5 rounded-xl bg-white/70 dark:bg-stone-800/60 border border-stone-200/50 dark:border-stone-800 space-y-0.5">
                        <div className="text-[10px] text-stone-400">{u.date}</div>
                        <div className="text-stone-700 dark:text-stone-300 font-serif italic">"{u.note}"</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-400">
                <span>Created {p.createdAt}</span>
                <button
                  onClick={() => setUpdateModalPrayerId(p.id)}
                  className="flex items-center gap-1 text-amber-700 dark:text-amber-400 hover:underline font-medium"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" /> Add Update
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
