
import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';
import { GroupCategory } from '../../types';
import { searchUsersApi, BackendUser } from '../../services/api';
import { Check, Search, X } from 'lucide-react';

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES: GroupCategory[] = [
  'Trip',
  'Roommates',
  'Dinner & Parties',
  'Project',
  'Family',
  'Event',
];

const BANNER_GRADIENTS = [
  { label: 'Deep Indigo', val: 'from-blue-600 to-indigo-700' },
  { label: 'Emerald Breeze', val: 'from-emerald-600 to-teal-700' },
  { label: 'Sunset Amber', val: 'from-amber-500 to-rose-600' },
  { label: 'Royal Violet', val: 'from-purple-600 to-indigo-800' },
  { label: 'Midnight Slate', val: 'from-slate-800 to-slate-950' },
];

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { createGroup } = useApp();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GroupCategory>('Trip');
  const [currency, setCurrency] = useState('₹');
  const [bannerColor, setBannerColor] = useState(BANNER_GRADIENTS[0].val);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<BackendUser[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<BackendUser[]>([]);

  const [isSearching, setIsSearching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Search actual registered users in PostgreSQL
  useEffect(() => {
    if (!isOpen || searchQuery.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    let cancelled = false;

    const timer = window.setTimeout(async () => {
      setIsSearching(true);

      try {
        const results = await searchUsersApi(searchQuery.trim());

        if (!cancelled) {
          setSearchResults(results);
        }
      } catch (err) {
        if (!cancelled) {
          setSearchResults([]);
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to search registered users.'
          );
        }
      } finally {
        if (!cancelled) {
          setIsSearching(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchQuery, isOpen]);

  const handleToggleUser = (user: BackendUser) => {
    setSelectedUsers((previous) => {
      const alreadySelected = previous.some(
        (selected) => selected.id === user.id
      );

      if (alreadySelected) {
        return previous.filter((selected) => selected.id !== user.id);
      }

      return [...previous, user];
    });
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setCategory('Trip');
    setCurrency('₹');
    setBannerColor(BANNER_GRADIENTS[0].val);
    setSearchQuery('');
    setSearchResults([]);
    setSelectedUsers([]);
    setError('');
  };

  const handleClose = () => {
    if (isSubmitting) return;

    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setError('Please enter a group name.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      await createGroup(
        {
          name: name.trim(),
          description: description.trim(),
          category,
          currency,
          bannerColor,
        },
        selectedUsers
      );

      resetForm();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create the group. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const labelClass =
    'block text-xs font-bold text-slate-200 uppercase tracking-wider mb-2';

  const inputClass =
    'w-full bg-[#0F172A] border border-slate-600 rounded-xl px-4 py-3 text-sm font-medium text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all';

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create New Expense Group"
      subtitle="Organize shared bills for trips, apartments, or events"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Group Name */}
        <div>
          <label className={labelClass}>Group Name *</label>

          <input
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Manali Snow Trek 🏔️, Apt 501 Flatmates"
            className={inputClass}
          />
        </div>

        {/* Description */}
        <div>
          <label className={labelClass}>Description</label>

          <input
            type="text"
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short overview of what this group shares"
            className={inputClass}
          />
        </div>

        {/* Category and Currency */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Category</label>

            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as GroupCategory)
              }
              className={inputClass}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Currency</label>

            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className={inputClass}
            >
              <option value="₹">INR (₹)</option>
              <option value="$">USD ($)</option>
              <option value="€">EUR (€)</option>
              <option value="£">GBP (£)</option>
            </select>
          </div>
        </div>

        {/* Banner Theme */}
        <div>
          <label className={labelClass}>Card Banner Theme</label>

          <div className="grid grid-cols-5 gap-3">
            {BANNER_GRADIENTS.map((gradient) => {
              const isSelected = bannerColor === gradient.val;

              return (
                <button
                  type="button"
                  key={gradient.label}
                  title={gradient.label}
                  aria-label={gradient.label}
                  aria-pressed={isSelected}
                  onClick={() => setBannerColor(gradient.val)}
                  className={`h-12 rounded-xl bg-gradient-to-r ${gradient.val} relative transition-all ${
                    isSelected
                      ? 'ring-2 ring-blue-400 ring-offset-2 ring-offset-[#111827] scale-[1.03]'
                      : 'border border-white/10 hover:scale-[1.03]'
                  }`}
                >
                  {isSelected && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <Check className="w-5 h-5 text-white drop-shadow-md" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-400 mt-2">
            Choose a colour theme for your group banner.
          </p>
        </div>

        {/* Search Registered Members */}
        <div>
          <div className="flex items-center justify-between gap-3 mb-2">
            <label className={labelClass}>
              Invite Registered Members
            </label>

            <span className="text-xs font-semibold text-blue-400 whitespace-nowrap">
              {selectedUsers.length} selected
            </span>
          </div>

          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setError('');
              }}
              placeholder="Search by registered user's name or email..."
              className={`${inputClass} pl-10`}
            />
          </div>

          <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-600 bg-[#0F172A] p-2 space-y-2">

            {isSearching ? (
              <p className="text-sm text-slate-400 text-center py-5">
                Searching registered users...
              </p>
            ) : searchQuery.trim().length < 2 ? (
              <p className="text-sm text-slate-400 text-center py-5">
                Enter at least 2 characters to search registered users.
              </p>
            ) : searchResults.length > 0 ? (
              searchResults.map((user) => {
                const isSelected = selectedUsers.some(
                  (selected) => selected.id === user.id
                );

                return (
                  <button
                    type="button"
                    key={user.id}
                    onClick={() => handleToggleUser(user)}
                    className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-blue-500/10 border-blue-500/50'
                        : 'bg-[#182338] border-slate-700 hover:border-slate-500 hover:bg-[#202D43]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-300 font-bold shrink-0">
                        {user.name.charAt(0).toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white">
                          {user.name}
                        </div>

                        <div className="text-xs text-slate-400 truncate">
                          {user.email}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : 'border-slate-500 bg-slate-800'
                      }`}
                    >
                      {isSelected && (
                        <Check className="w-3.5 h-3.5" />
                      )}
                    </span>
                  </button>
                );
              })
            ) : (
              <p className="text-sm text-slate-400 text-center py-5">
                No registered users found.
              </p>
            )}
          </div>

          {/* Selected Members */}
          {selectedUsers.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {selectedUsers.map((user) => (
                <span
                  key={user.id}
                  className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 text-blue-300 rounded-full px-3 py-1.5 text-xs"
                >
                  {user.name}

                  <button
                    type="button"
                    onClick={() => handleToggleUser(user)}
                    aria-label={`Remove ${user.name}`}
                    className="hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <p className="text-xs text-slate-400 mt-2">
            Search for existing Fairshare accounts and select the members
            you want to add.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="px-4 py-2.5 text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={!name.trim() || isSubmitting}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-white text-sm font-bold shadow-md shadow-blue-600/20 transition-all"
          >
            {isSubmitting ? 'Creating Group...' : 'Create Group'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
