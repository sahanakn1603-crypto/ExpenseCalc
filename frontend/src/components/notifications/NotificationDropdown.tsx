import React, { useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Bell, CheckCheck, Clock, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ isOpen, onClose }) => {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead } = useApp();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleNotificationClick = (id: string, groupId?: string, settlementId?: string) => {
    markNotificationAsRead(id);
    onClose();
    if (settlementId) {
      navigate('/settlements');
    } else if (groupId) {
      navigate(`/groups/${groupId}`);
    }
  };

  return (
    <div
      ref={dropdownRef}
      className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#131B2E] rounded-2xl shadow-2xl border border-slate-700 py-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
    >
      <div className="flex items-center justify-between px-4 pb-3 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-blue-400" />
          <span className="font-black text-sm text-white">Notifications</span>
          <span className="px-2 py-0.5 text-[11px] font-black bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-full">
            {notifications.filter((n) => !n.isRead).length} new
          </span>
        </div>
        <button
          onClick={markAllNotificationsAsRead}
          className="text-xs text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1 transition-colors"
        >
          <CheckCheck className="w-3.5 h-3.5" />
          Mark all read
        </button>
      </div>

      <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-800">
        {notifications.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs font-bold">
            No notifications yet
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => handleNotificationClick(notif.id, notif.groupId, notif.settlementId)}
              className={`p-3.5 hover:bg-slate-800/60 cursor-pointer transition-colors flex gap-3 ${
                !notif.isRead ? 'bg-blue-600/10' : ''
              }`}
            >
              <div
                className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                  !notif.isRead ? 'bg-blue-400' : 'bg-transparent'
                }`}
              />
              <div className="flex-1">
                <div className="flex items-start justify-between gap-1">
                  <h4 className="text-xs font-black text-white">{notif.title}</h4>
                  <span className="text-[10px] text-slate-400 flex items-center gap-0.5 shrink-0 font-medium">
                    <Clock className="w-2.5 h-2.5" />
                    {notif.timestamp}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                  {notif.message}
                </p>
                {(notif.groupId || notif.settlementId) && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-400 mt-1.5 hover:underline">
                    View details <ExternalLink className="w-2.5 h-2.5" />
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="pt-2 px-4 border-t border-slate-700 text-center">
        <button
          onClick={() => {
            onClose();
            navigate('/notifications');
          }}
          className="text-xs font-bold text-slate-300 hover:text-blue-400 transition-colors"
        >
          View all in Notification Center &rarr;
        </button>
      </div>
    </div>
  );
};
