"use client";

import React, { useState } from "react";
import { Check, DollarSign, Leaf, Sparkles, User, X } from "lucide-react";

export interface UserPreferences {
  user_id: number;
  prefers_organic: boolean;
  max_price_limit: number | null;
  notes: string | null;
}

interface PreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: UserPreferences;
  onSave: (updated: UserPreferences) => Promise<void>;
  onSwitchUser: (userId: number) => void;
}

export function PreferencesModal({
  isOpen,
  onClose,
  preferences,
  onSave,
  onSwitchUser,
}: PreferencesModalProps) {
  const [userId, setUserId] = useState(preferences.user_id);
  const [prefersOrganic, setPrefersOrganic] = useState(preferences.prefers_organic);
  const [maxPrice, setMaxPrice] = useState(preferences.max_price_limit?.toString() || "20");
  const [notes, setNotes] = useState(preferences.notes || "");
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        user_id: userId,
        prefers_organic: prefersOrganic,
        max_price_limit: maxPrice ? parseFloat(maxPrice) : null,
        notes: notes.trim() || null,
      });
      setSavedSuccess(true);
      setTimeout(() => {
        setSavedSuccess(false);
        onClose();
      }, 900);
    } finally {
      setSaving(false);
    }
  };

  const handleUserSelect = (uid: number) => {
    setUserId(uid);
    onSwitchUser(uid);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-100 bg-white p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">AI Customer Memory</h2>
              <p className="text-xs text-slate-500">PostgreSQL-persisted shopping context</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User Switcher */}
        <div className="mt-4">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Active User Profile
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleUserSelect(1)}
              className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-semibold transition-all ${
                userId === 1
                  ? "border-emerald-600 bg-emerald-50/80 text-emerald-800 ring-2 ring-emerald-600/20"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <User className="h-4 w-4" />
              <span>User 1 (Alex - Organic)</span>
            </button>
            <button
              type="button"
              onClick={() => handleUserSelect(2)}
              className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-semibold transition-all ${
                userId === 2
                  ? "border-emerald-600 bg-emerald-50/80 text-emerald-800 ring-2 ring-emerald-600/20"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <User className="h-4 w-4" />
              <span>User 2 (Bob - $10 Cap)</span>
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Organic Switch */}
          <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Leaf className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-800">Strict Organic Preference</div>
                <div className="text-[11px] text-slate-500">Agent filters only certified organic items</div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={prefersOrganic}
              onChange={(e) => setPrefersOrganic(e.target.checked)}
              className="h-5 w-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
            />
          </div>

          {/* Budget Limit */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Default Max Price Per Item (USD)
            </label>
            <div className="relative mt-1.5">
              <DollarSign className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="number"
                step="0.5"
                min="1"
                max="100"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="20.00"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-4 text-xs font-medium text-slate-800 transition-all focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <span className="text-[10px] text-slate-400">
              Outputs exceeding this limit are flagged by the Tier 3 anti-hallucination validator.
            </span>
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Dietary Restrictions & Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Gluten-free diet, strict peanut allergy, prefers vegan..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-800 placeholder-slate-400 transition-all focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold text-white shadow-md transition-all ${
                savedSuccess
                  ? "bg-emerald-700"
                  : "bg-emerald-600 hover:bg-emerald-700 active:scale-98"
              }`}
            >
              {savedSuccess ? (
                <>
                  <Check className="h-4 w-4" /> Preferences Saved!
                </>
              ) : saving ? (
                "Saving to PostgreSQL..."
              ) : (
                "Save Preferences to Agent Memory"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

