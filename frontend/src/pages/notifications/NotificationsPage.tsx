import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Bell,
  CheckCheck,
  Clock,
  ExternalLink,
  CreditCard,
  PlusCircle,
  Users,
  AlertTriangle,
  Check,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const NotificationsPage: React.FC = () => {
  const {
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    currentUser,
    acceptGroupInvitation,
    declineGroupInvitation,
    groups,
  } = useApp();

  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');
  const navigate = useNavigate();

  const userNotifications = notifications.filter(
    (n) => n.userId === currentUser.id || !n.userId
  );

  const filteredNotifs = userNotifications.filter(
    (n) => filter === 'ALL' || !n.isRead
  );

  const getIcon = (type: string) => {
    switch (type) {
      case 'PAYMENT_REPORTED':
      case 'PAYMENT_CONFIRMED':
        return <CreditCard className="w-5 h-5 text-emerald-600" />;
      case 'PAYMENT_DISPUTED':
        return <AlertTriangle className="w-5 h-5 text-rose-600" />;
      case 'EXPENSE_ADDED':
      case 'EXPENSE_UPDATED':
        return <PlusCircle className="w-5 h-5 text-blue-600" />;
      case 'GROUP_INVITE':
        return <Users className="w-5 h-5 text-purple-600" />;
      default:
        return <Bell className="w-5 h-5 text-slate-500" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
            Notification Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
            Audit logs of expense creations, settlement suggestions, and payment approvals
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex bg-white border border-slate-200 rounded-full p-1 text-xs font-semibold shadow-sm">
            <button
              onClick={() => setFilter('ALL')}
              className={`px-4 py-1.5 rounded-full whitespace-nowrap tabular-nums transition-colors ${
                filter === 'ALL'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              All ({userNotifications.length})
            </button>

            <button
              onClick={() => setFilter('UNREAD')}
              className={`px-4 py-1.5 rounded-full whitespace-nowrap tabular-nums transition-colors ${
                filter === 'UNREAD'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              Unread ({userNotifications.filter((n) => !n.isRead).length})
            </button>
          </div>

          <button
            onClick={markAllNotificationsAsRead}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 text-xs font-semibold whitespace-nowrap shadow-sm transition-colors"
          >
            <CheckCheck className="w-4 h-4 text-blue-600" />
            Mark all read
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-200 overflow-hidden">
        {filteredNotifs.length === 0 ? (
          <div className="py-20 px-6 text-center text-slate-500 text-sm font-medium">
            <Bell className="w-14 h-14 p-3.5 rounded-full bg-slate-100 text-slate-400 mx-auto mb-3" />
            No notifications in this view.
          </div>
        ) : (
          filteredNotifs.map((notif) => {
            const group = groups.find((g) => g.id === notif.groupId);

            const isPendingInvitation =
              notif.type === 'GROUP_INVITE' &&
              group?.participants.some(
                (p) =>
                  p.userId === currentUser.id && p.status === 'invited'
              );

            return (
              <div
                key={notif.id}
                onClick={() => {
                  markNotificationAsRead(notif.id);

                  if (notif.settlementId) navigate('/settlements');
                  else if (notif.groupId) navigate(`/groups/${notif.groupId}`);
                }}
                className={`relative p-4 sm:px-6 sm:py-5 transition-colors cursor-pointer flex items-start gap-3 sm:gap-4 border-l-4 ${
                  !notif.isRead
                    ? 'border-l-blue-600 bg-blue-50/60 hover:bg-blue-50'
                    : 'border-l-transparent hover:bg-slate-50'
                }`}
              >
                <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center shrink-0 border border-slate-200 shadow-sm">
                  {getIcon(notif.type)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-3">
                    <h3 className="min-w-0 text-sm font-bold text-slate-900 flex items-center gap-2">
                      {notif.title}

                      {!notif.isRead && (
                        <span className="w-2 h-2 rounded-full bg-blue-600 ring-4 ring-blue-100 shrink-0" />
                      )}
                    </h3>

                    <span className="text-[11px] font-medium text-slate-500 shrink-0 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {notif.timestamp}
                    </span>
                  </div>

                  <p className="text-[13px] text-slate-600 mt-1 leading-relaxed break-words">
                    {notif.message}
                  </p>

                  {isPendingInvitation && (
                    <div
                      className="flex flex-wrap items-center gap-2 mt-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => {
                          acceptGroupInvitation(notif.groupId!);
                          markNotificationAsRead(notif.id);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-semibold shadow-sm hover:bg-emerald-700 transition-colors"
                      >
                        <Check className="w-4 h-4" />
                        Accept
                      </button>

                      <button
                        onClick={() => {
                          declineGroupInvitation(notif.groupId!);
                          markNotificationAsRead(notif.id);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-rose-300 text-rose-600 text-xs font-semibold hover:bg-rose-50 transition-colors"
                      >
                        <X className="w-4 h-4" />
                        Decline
                      </button>
                    </div>
                  )}

                  {(notif.groupId || notif.settlementId) && (
                    <span className="flex w-fit items-center gap-1 text-xs font-semibold text-blue-600 mt-3 hover:underline underline-offset-2">
                      View linked record <ExternalLink className="w-3 h-3" />
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};