
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';
import { UserPlus, Phone, Mail, User } from 'lucide-react';

interface AddGuestModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
  groupName: string;
}

export const AddGuestModal: React.FC<AddGuestModalProps> = ({
  isOpen,
  onClose,
  groupId,
  groupName,
}) => {
  const { addGuestToGroup } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

 
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!name.trim()) return;

  try {
    await addGuestToGroup(groupId, {
      name: name.trim(),
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
    });

    setName('');
    setPhone('');
    setEmail('');
    onClose();
  } catch (error) {
    console.error('Failed to add guest:', error);
    alert(
      error instanceof Error
        ? error.message
        : 'Unable to add guest. Please try again.'
    );
  }
};


  const labelClass =
    'flex items-center gap-2 mb-2 text-xs font-bold uppercase tracking-wider text-slate-200';

  const inputClass =
    'w-full bg-[#0F172A] border border-slate-600 rounded-xl px-4 py-3 text-sm font-medium text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Guest Participant"
      subtitle={`Include non-registered participants in ${groupName}`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Information */}
        <div className="bg-amber-500/10 border border-amber-400/30 rounded-xl p-4">
          <p className="font-bold text-sm text-amber-300">
            No account required!
          </p>
          <p className="text-xs text-amber-200/90 mt-1 leading-relaxed">
            Guests are included in equal/custom splits, balances, and reports.
            If they sign up later, their financial history can be claimed seamlessly.
          </p>
        </div>

        {/* Name */}
        <div>
          <label className={labelClass}>
            <User className="w-4 h-4 text-blue-400" />
            Guest Full Name *
          </label>

          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Vikram Sharma"
            className={inputClass}
          />
        </div>

        {/* Phone */}
        <div>
          <label className={labelClass}>
            <Phone className="w-4 h-4 text-blue-400" />
            Phone Number
            <span className="text-slate-400 normal-case tracking-normal font-medium">
              (Recommended for settlements)
            </span>
          </label>

          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 00000"
            className={inputClass}
          />
        </div>

        {/* Email */}
        <div>
          <label className={labelClass}>
            <Mail className="w-4 h-4 text-blue-400" />
            Email
            <span className="text-slate-400 normal-case tracking-normal font-medium">
              (Optional)
            </span>
          </label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vikram@example.com"
            className={inputClass}
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={!name.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-white text-sm font-bold shadow-md shadow-blue-600/20 transition-all"
          >
            <UserPlus className="w-4 h-4" />
            Add to Group
          </button>
        </div>
      </form>
    </Modal>
  );
};
