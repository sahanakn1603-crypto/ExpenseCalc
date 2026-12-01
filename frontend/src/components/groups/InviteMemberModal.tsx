import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';
import { Search, UserPlus, Check } from 'lucide-react';

interface InviteMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
  groupName: string;
}

export const InviteMemberModal: React.FC<InviteMemberModalProps> = ({
  isOpen,
  onClose,
  groupId,
  groupName,
}) => {
  const { users, groups, inviteUserToGroup } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  const currentGroup = groups.find((g) => g.id === groupId);
  const existingUserIds = currentGroup?.participants.map((p) => p.userId).filter(Boolean) || [];

  const filteredUsers = users.filter(
    (u) =>
      !existingUserIds.includes(u.id) &&
      (u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleInvite = (userId: string) => {
    inviteUserToGroup(groupId, userId);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Invite Registered User"
      subtitle={`Add members to "${groupName}"`}
      maxWidth="md"
    >
      <div className="space-y-4">
        {/* Search input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name or email..."
            aria-label="Search by name or email"
            className="w-full h-11 bg-white border border-slate-300 rounded-xl pl-10 pr-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 shadow-xs transition focus:outline-hidden focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/30"
          />
        </div>

        {/* Result count */}
        {filteredUsers.length > 0 && (
          <p className="text-xs font-semibold text-slate-300">
            Available users ({filteredUsers.length})
          </p>
        )}

        {/* User list */}
        <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
          {filteredUsers.length === 0 ? (
            <div className="flex flex-col items-center gap-3 text-center px-4 py-8 rounded-xl border border-dashed border-slate-600">
              <span className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-700/60 text-slate-300">
                {searchTerm ? <Search className="w-5 h-5" /> : <Check className="w-5 h-5" />}
              </span>
              <p className="text-sm font-medium text-slate-300">
                {searchTerm ? 'No matching users found' : 'All available users already in this group!'}
              </p>
            </div>
          ) : (
            filteredUsers.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-700 bg-slate-800/60 hover:bg-slate-800 hover:border-indigo-500/60 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={u.avatar}
                    alt={u.name}
                    className="w-10 h-10 shrink-0 rounded-full object-cover ring-2 ring-slate-600"
                  />
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-white truncate">{u.name}</h4>
                    <p className="text-xs text-slate-400 truncate">{u.email}</p>
                    <p className="text-xs text-slate-300 tabular-nums truncate">
                      {u.phone || 'No phone number'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleInvite(u.id)}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm transition-colors text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Invite
                </button>
              </div>
            ))
          )}
        </div>

        <div className="pt-4 border-t border-slate-700 flex justify-end">
          <button
            onClick={onClose}
            className="w-full sm:w-auto h-10 px-6 text-sm font-semibold text-slate-200 border border-slate-600 hover:bg-slate-700 hover:text-white rounded-xl transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
};