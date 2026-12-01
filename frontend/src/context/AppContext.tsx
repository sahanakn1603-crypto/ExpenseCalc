
import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  User,
  Group,
  Expense,
  SettlementPayment,
  NotificationItem,
  AIMessage,
  Participant,
  ParticipantBalance,
} from '../types';

import {
   createGroupApi,
  getGroupsApi,
  getGroupDetailsApi,
  archiveGroupApi,
  restoreGroupApi,
  deleteGroupApi,
  addGroupParticipantApi,
  searchUsersApi,
  getCurrentUser,
  type BackendGroup,
  type BackendGroupDetails,
  type BackendUser,
  type GroupCreateData,
  createExpenseApi,
  getGroupExpensesApi,
  deleteExpenseApi,
  type BackendExpense,
  type ExpenseCreateData,
} from '../services/api';

import {
  initialUsers,
  initialGroups,
  initialExpenses,
  initialSettlements,
  initialNotifications,
} from '../data/mockData';

import {
  calculateGroupBalances,
  generateOptimizedSettlements,
  SuggestedTransfer,
} from '../utils/settlement';

import { processAssistantQuery } from '../utils/aiEngine';
import { roundToTwo } from '../utils/money';

interface AppContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
   isAuthLoading: boolean;
  users: User[];
  groups: Group[];
  expenses: Expense[];
  settlements: SettlementPayment[];
  notifications: NotificationItem[];
  unreadNotifsCount: number;
  aiMessages: AIMessage[];
  isAiThinking: boolean;

  // Group actions
  createGroup: (
    groupData: Omit<
      Group,
      'id' | 'createdAt' | 'createdBy' | 'participants' | 'isArchived'
    >,
    initialParticipants?: BackendUser[]
  ) => Promise<Group>;

    updateGroup: (groupId: string, data: Partial<Group>) => void;
  archiveGroup: (groupId: string) => Promise<void>;
  restoreGroup: (groupId: string) => Promise<void>;
  deleteGroup: (groupId: string) => Promise<void>;
  addGuestToGroup: (
    groupId: string,
    guestData: { name: string; phone?: string; email?: string }
  ) => Promise<Participant>;
  inviteUserToGroup: (groupId: string, userId: string) => void;
  acceptGroupInvitation: (groupId: string) => void;
  declineGroupInvitation: (groupId: string) => void;

  // Expense actions
  addExpense: (
    expenseData: Omit<Expense, 'id' | 'createdAt' | 'createdById'>
  ) => Promise<Expense>;
  deleteExpense: (expenseId: string) => Promise<void>;

  // Settlement actions
  reportPayment: (data: {
    groupId: string;
    payerId: string;
    receiverId: string;
    suggestedAmount: number;
    paidAmount: number;
    paymentMethod: string;
    referenceId?: string;
    proofNote?: string;
  }) => SettlementPayment;

  confirmPayment: (settlementId: string) => void;
  disputePayment: (settlementId: string, reason: string) => void;

  // Notification actions
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;

  // AI assistant
  sendAiQuery: (query: string, activeGroupId?: string) => Promise<void>;
  clearAiChat: () => void;

  // Calculations
  getGroupBalances: (groupId: string) => ParticipantBalance[];
  getGroupSettlementSuggestions: (groupId: string) => SuggestedTransfer[];

  getUserNetFinancials: () => {
    totalPaid: number;
    totalOwed: number;
    totalReceivable: number;
    netBalance: number;
    activeGroupsCount: number;
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const currencyToCode: Record<string, 'INR' | 'USD' | 'EUR' | 'GBP'> = {
  '₹': 'INR',
  '$': 'USD',
  '€': 'EUR',
  '£': 'GBP',
  INR: 'INR',
  USD: 'USD',
  EUR: 'EUR',
  GBP: 'GBP',
};

const currencyToSymbol: Record<string, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

const mapBackendGroup = (
  backendGroup: BackendGroup,
  participants: Participant[] = []
): Group => ({
  id: backendGroup.id,
  name: backendGroup.name,
  description: backendGroup.description || '',
  category: backendGroup.category as Group['category'],
  currency: currencyToSymbol[backendGroup.currency] || '₹',
  bannerColor: backendGroup.banner_color || '',
  coverImage: backendGroup.cover_image_url || undefined,
  createdAt: backendGroup.created_at,
  createdBy: backendGroup.created_by,
  participants,
  isArchived: backendGroup.is_archived,
});

const mapBackendParticipants = (
  details: BackendGroupDetails,
  users: User[],
  currentUser: User
): Participant[] =>
  details.participants.map((participant) => {
    const matchedUser = users.find(
      (user) => user.id === participant.user_id
    );

    const isCurrentUser = participant.user_id === currentUser.id;
    const user = isCurrentUser ? currentUser : matchedUser;

    return {
      id: participant.id,
      userId: participant.user_id || undefined,
      name:
        participant.name ||
        participant.guest_name ||
        user?.name ||
        'Group member',
      email: participant.email || user?.email,
      avatar:
        user?.avatar ||
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      isGuest: participant.member_type === 'guest',
      role: participant.role,
      status: 'active',
      joinedAt: participant.joined_at,
    };
  });

// Convert backend expense data into the frontend Expense structure.
const mapBackendExpense = (backendExpense: BackendExpense): Expense => ({
  id: backendExpense.id,
  groupId: backendExpense.group_id,
  title: backendExpense.description,
  description: backendExpense.description,
  totalAmount: Number(backendExpense.total_amount),
  category: backendExpense.category,
  splitMethod: 'EXACT',
  payers: [
    {
      participantId: backendExpense.paid_by_participant_id,
      amount: Number(backendExpense.total_amount),
    },
  ],
  splits: backendExpense.splits.map((split) => ({
    participantId: split.participant_id,
    shareAmount: Number(split.amount_owed),
  })),
  date: backendExpense.expense_date,
  createdAt: backendExpense.created_at,
  receiptUrl: backendExpense.receipt_url || undefined,
  notes: backendExpense.notes || undefined,
  createdById: backendExpense.created_by,
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [users] = useState<User[]>(() => {
    const registeredUsers = JSON.parse(
      localStorage.getItem('fairshare_users') || '[]'
    );

    const mappedRegisteredUsers = registeredUsers.map((u: any) => ({
      ...u,
      id: String(u.id),
      avatar:
        u.avatar ||
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      role: u.role || 'USER',
    })) as User[];

    const combined = [...initialUsers];

    mappedRegisteredUsers.forEach((registeredUser) => {
      if (
        !combined.some(
          (u) =>
            u.email?.toLowerCase() ===
            registeredUser.email?.toLowerCase()
        )
      ) {
        combined.push(registeredUser);
      }
    });

    return combined;
  });

  const [currentUser, setCurrentUser] = useState<User>(() => {
    
    const authSaved = localStorage.getItem('fairshare_logged_in_user');
    const legacySaved = localStorage.getItem('equisplit_user');

    try {
      if (authSaved) {
        const parsed = JSON.parse(authSaved);

        return {
          ...parsed,
          id: String(parsed.id),
          name: parsed.name || '',
          email: parsed.email || '',
          avatar:
            parsed.avatar ||
            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
          role: parsed.role || 'USER',
        } as User;
      }

      if (legacySaved) {
        return JSON.parse(legacySaved) as User;
      }
    } catch (error) {
      console.error('Unable to load logged-in user:', error);
    }

    return initialUsers[0];
  });
  const [isAuthLoading, setIsAuthLoading] = useState(
  () => Boolean(localStorage.getItem('fairshare_access_token'))
);
// Fetch the latest logged-in user from the backend.

// Fetch the latest logged-in user from the backend.
useEffect(() => {
  let cancelled = false;

  const loadCurrentUser = async () => {
    const token = localStorage.getItem('fairshare_access_token');

    if (!token) {
      setIsAuthLoading(false);
      return;
    }

    try {
      const backendUser = await getCurrentUser();

      if (cancelled) return;

      setCurrentUser((previous) => ({
        ...previous,
        id: String(backendUser.id),
        name: backendUser.name,
        email: backendUser.email,
        phone: backendUser.phone ?? undefined,
        age: backendUser.age ?? undefined,
        gender: backendUser.gender ?? undefined,
      }));
    } catch (error) {
      console.error('Unable to fetch current user:', error);
    } finally {
      if (!cancelled) {
        setIsAuthLoading(false);
      }
    }
  };

  loadCurrentUser();

  return () => {
    cancelled = true;
  };
}, []);

  const [groups, setGroups] = useState<Group[]>(() => {
    const saved = localStorage.getItem('equisplit_groups');
    return saved ? JSON.parse(saved) : initialGroups;
  });

  // Load groups and their participants from the backend.
  useEffect(() => {
    let cancelled = false;

    const loadBackendGroups = async () => {
      const token = localStorage.getItem('fairshare_access_token');

      if (!token) return;

      try {
        const backendGroups = await getGroupsApi();

        const groupsWithParticipants = await Promise.all(
          backendGroups.map(async (backendGroup) => {
            const details = await getGroupDetailsApi(backendGroup.id);

            const participants = mapBackendParticipants(
              details,
              users,
              currentUser
            );

            return mapBackendGroup(details, participants);
          })
        );

        if (!cancelled) {
          setGroups(groupsWithParticipants);
        }
      } catch (error) {
        console.error('Unable to load groups from the backend:', error);
      }
    };

    loadBackendGroups();

    return () => {
      cancelled = true;
    };
  }, [currentUser.id, users]);

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('equisplit_expenses');
    return saved ? JSON.parse(saved) : initialExpenses;
  });

  // Load saved expenses from the backend for every group.
  useEffect(() => {
    let cancelled = false;
    const token = localStorage.getItem('fairshare_access_token');

    if (!token || groups.length === 0) return;

    const loadBackendExpenses = async () => {
      const results = await Promise.all(
        groups.map(async (group) => {
          try {
            const backendExpenses = await getGroupExpensesApi(group.id);

            return {
              groupId: group.id,
              expenses: backendExpenses.map(mapBackendExpense),
              success: true as const,
            };
          } catch (error) {
            console.error(
              `Unable to load expenses for group ${group.name}:`,
              error
            );

            return {
              groupId: group.id,
              expenses: [] as Expense[],
              success: false as const,
            };
          }
        })
      );

      if (cancelled) return;

      const successfulGroupIds = results
        .filter((result) => result.success)
        .map((result) => result.groupId);

      if (successfulGroupIds.length === 0) return;

      const backendExpenses = results
        .filter((result) => result.success)
        .flatMap((result) => result.expenses);

      setExpenses((previous) => [
        ...backendExpenses,
        ...previous.filter(
          (expense) => !successfulGroupIds.includes(expense.groupId)
        ),
      ]);
    };

    loadBackendExpenses();

    return () => {
      cancelled = true;
    };
  }, [groups, currentUser.id]);

  const [settlements, setSettlements] = useState<SettlementPayment[]>(() => {
    const saved = localStorage.getItem('equisplit_settlements');
    return saved ? JSON.parse(saved) : initialSettlements;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('equisplit_notifs');
    return saved ? JSON.parse(saved) : initialNotifications;
  });

  const [aiMessages, setAiMessages] = useState<AIMessage[]>([
    {
      id: 'ai-welcome',
      sender: 'assistant',
      content: `Hello ${currentUser.name}! I am your AI Expense Assistant. Ask me anything about your shared expenses, category spending, who owes you money, or pending bill settlements.`,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    },
  ]);

  const [isAiThinking, setIsAiThinking] = useState(false);

  // Sync current user to localStorage.
  useEffect(() => {
    localStorage.setItem('equisplit_user', JSON.stringify(currentUser));

    localStorage.setItem(
      'fairshare_logged_in_user',
      JSON.stringify({
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        role: currentUser.role,
        avatar: currentUser.avatar,
      })
    );
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('equisplit_groups', JSON.stringify(groups));
  }, [groups]);

  useEffect(() => {
    localStorage.setItem('equisplit_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('equisplit_settlements', JSON.stringify(settlements));
  }, [settlements]);

  useEffect(() => {
    localStorage.setItem('equisplit_notifs', JSON.stringify(notifications));
  }, [notifications]);

  // Unread notifications.
  const unreadNotifsCount = notifications.filter(
    (n) => (n.userId === currentUser.id || !n.userId) && !n.isRead
  ).length;

  // Push notification.
  const pushNotification = (
    notif: Omit<NotificationItem, 'id' | 'timestamp' | 'isRead'>
  ) => {
    const newNotif: NotificationItem = {
      ...notif,
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: 'Just now',
      isRead: false,
    };

    setNotifications((prev) => [newNotif, ...prev]);
  };

  // Create group using the real backend.
  const createGroup = async (
    groupData: Omit<
      Group,
      'id' | 'createdAt' | 'createdBy' | 'participants' | 'isArchived'
    >,
    initialParticipants: BackendUser[] = []
  ): Promise<Group> => {
    const payload: GroupCreateData = {
      name: groupData.name.trim(),
      description: groupData.description?.trim() || null,
      category: groupData.category,
      cover_image_url: groupData.coverImage || null,
      currency: currencyToCode[groupData.currency] || 'INR',
      banner_color: groupData.bannerColor || null,
    };

    const created = await createGroupApi(payload);
    const groupId = created.group.id;

    for (const member of initialParticipants) {
      await addGroupParticipantApi(groupId, {
        member_type: 'registered',
        email: member.email,
      });
    }

    const details = await getGroupDetailsApi(groupId);

    const participants = mapBackendParticipants(
      details,
      users,
      currentUser
    );

    const newGroup = mapBackendGroup(details, participants);

    setGroups((prev) => [
      newGroup,
      ...prev.filter((group) => group.id !== newGroup.id),
    ]);

    pushNotification({
      userId: currentUser.id,
      type: 'GROUP_INVITE',
      title: 'Group Created',
      message: `You successfully created "${newGroup.name}" with ${newGroup.participants.length} members.`,
      groupId: newGroup.id,
    });

    return newGroup;
  };

  const updateGroup = (groupId: string, data: Partial<Group>) => {
    setGroups((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, ...data } : g))
    );
  };

  // Archive a group through the backend.
  const archiveGroup = async (groupId: string): Promise<void> => {
    await archiveGroupApi(groupId);

    setGroups((prev) =>
      prev.map((group) =>
        group.id === groupId ? { ...group, isArchived: true } : group
      )
    );
  };

  // Restore an archived group through the backend.
  const restoreGroup = async (groupId: string): Promise<void> => {
    await restoreGroupApi(groupId);

    setGroups((prev) =>
      prev.map((group) =>
        group.id === groupId ? { ...group, isArchived: false } : group
      )
    );
  };

  // Permanently delete a group through the backend.
  const deleteGroup = async (groupId: string): Promise<void> => {
    await deleteGroupApi(groupId);

    setGroups((prev) => prev.filter((group) => group.id !== groupId));
    setExpenses((prev) =>
      prev.filter((expense) => expense.groupId !== groupId)
    );
    setSettlements((prev) =>
      prev.filter((settlement) => settlement.groupId !== groupId)
    );
    setNotifications((prev) =>
      prev.filter((notification) => notification.groupId !== groupId)
    );
  };

  
const addGuestToGroup = async (
  groupId: string,
  guestData: { name: string; phone?: string; email?: string }
): Promise<Participant> => {
  // Save the guest in the backend database first.
  const backendParticipant = await addGroupParticipantApi(groupId, {
    member_type: 'guest',
    guest_name: guestData.name.trim(),
    email: guestData.email?.trim() || undefined,
  });

  // Use the real UUID returned by the backend.
  const newGuest: Participant = {
    id: backendParticipant.id,
    name:
      backendParticipant.name ||
      backendParticipant.guest_name ||
      guestData.name,
    email: backendParticipant.email || guestData.email,
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    isGuest: true,
    role: backendParticipant.role,
    status: 'active',
    joinedAt: backendParticipant.joined_at,
  };

  setGroups((prev) =>
    prev.map((group) =>
      group.id === groupId
        ? {
            ...group,
            participants: [
              ...group.participants.filter(
                (participant) => participant.id !== newGuest.id
              ),
              newGuest,
            ],
          }
        : group
    )
  );

  return newGuest;
};


  const inviteUserToGroup = (groupId: string, userId: string) => {
    const targetUser = users.find((u) => u.id === userId);
    const targetGroup = groups.find((g) => g.id === groupId);

    if (!targetUser || !targetGroup) return;

    const alreadyExists = targetGroup.participants.some(
      (p) => p.userId === userId
    );

    if (alreadyExists) return;

    const newParticipant: Participant = {
      id: `p-${targetUser.name.toLowerCase().replace(/\s+/g, '')}-${Date.now().toString().slice(-4)}`,
      userId: targetUser.id,
      name: targetUser.name,
      email: targetUser.email,
      avatar: targetUser.avatar,
      isGuest: false,
      role: 'member',
      status: 'invited',
      joinedAt: new Date().toISOString(),
    };

    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              participants: [...g.participants, newParticipant],
            }
          : g
      )
    );

    pushNotification({
      userId,
      type: 'GROUP_INVITE',
      title: 'Group Invitation',
      message: `${currentUser.name} invited you to join "${targetGroup.name}".`,
      groupId,
    });
  };

  const acceptGroupInvitation = (groupId: string) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              participants: g.participants.map((p) =>
                p.userId === currentUser.id && p.status === 'invited'
                  ? { ...p, status: 'active' }
                  : p
              ),
            }
          : g
      )
    );

    setNotifications((prev) =>
      prev.map((n) =>
        n.userId === currentUser.id &&
        n.groupId === groupId &&
        n.type === 'GROUP_INVITE'
          ? { ...n, isRead: true, title: 'Invitation Accepted' }
          : n
      )
    );
  };

  const declineGroupInvitation = (groupId: string) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              participants: g.participants.map((p) =>
                p.userId === currentUser.id && p.status === 'invited'
                  ? { ...p, status: 'declined' }
                  : p
              ),
            }
          : g
      )
    );

    setNotifications((prev) =>
      prev.map((n) =>
        n.userId === currentUser.id &&
        n.groupId === groupId &&
        n.type === 'GROUP_INVITE'
          ? { ...n, isRead: true, title: 'Invitation Declined' }
          : n
      )
    );
  };

  // Expense actions use the FastAPI backend.
  const addExpense = async (
    expenseData: Omit<Expense, 'id' | 'createdAt' | 'createdById'>
  ): Promise<Expense> => {
    const targetGroup = groups.find(
      (group) => group.id === expenseData.groupId
    );

    if (!targetGroup) {
      throw new Error('The selected group could not be found.');
    }

    if (expenseData.payers.length !== 1) {
      throw new Error(
        'The backend currently supports only one payer per expense.'
      );
    }

    if (
      expenseData.splitMethod !== 'EQUAL' &&
      expenseData.splitMethod !== 'EXACT'
    ) {
      throw new Error(
        'Percentage splits are not supported by the backend yet. Please choose Equal or Custom.'
      );
    }

    // Send category, selected date and receipt URL to FastAPI.
    const payload: ExpenseCreateData = {
      description: expenseData.title.trim(),
      notes: expenseData.notes || null,
      total_amount: expenseData.totalAmount,
      category: expenseData.category,
      expense_date: expenseData.date,
      receipt_url: expenseData.receiptUrl || null,
      paid_by_participant_id: expenseData.payers[0].participantId,
      split_type: expenseData.splitMethod === 'EQUAL' ? 'equal' : 'custom',
      splits: expenseData.splits.map((split) => ({
        participant_id: split.participantId,
        ...(expenseData.splitMethod === 'EXACT'
          ? { amount_owed: split.shareAmount }
          : {}),
      })),
    };

    const backendExpense = await createExpenseApi(
      expenseData.groupId,
      payload
    );

    const newExpense = mapBackendExpense(backendExpense);

    setExpenses((previous) => [
      newExpense,
      ...previous.filter((expense) => expense.id !== newExpense.id),
    ]);

    targetGroup.participants.forEach((participant) => {
      if (participant.userId && participant.userId !== currentUser.id) {
        const split = newExpense.splits.find(
          (item) => item.participantId === participant.id
        );

        pushNotification({
          userId: participant.userId,
          type: 'EXPENSE_ADDED',
          title: `New Expense in ${targetGroup.name}`,
          message: `${currentUser.name} added "${newExpense.title}" of ${targetGroup.currency}${newExpense.totalAmount}. ${
            split
              ? `Your share is ${targetGroup.currency}${split.shareAmount}.`
              : ''
          }`,
          groupId: targetGroup.id,
          expenseId: newExpense.id,
        });
      }
    });

    return newExpense;
  };

  const deleteExpense = async (expenseId: string): Promise<void> => {
    const expense = expenses.find((item) => item.id === expenseId);

    if (!expense) return;

    // Backend-created expenses use UUIDs. Older mock expenses remain local-only.
    const isBackendId =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        expenseId
      );

    if (isBackendId) {
      await deleteExpenseApi(expense.groupId, expenseId);
    }

    setExpenses((previous) =>
      previous.filter((item) => item.id !== expenseId)
    );
  };

  // Settlement actions.
  const reportPayment = (data: {
    groupId: string;
    payerId: string;
    receiverId: string;
    suggestedAmount: number;
    paidAmount: number;
    paymentMethod: string;
    referenceId?: string;
    proofNote?: string;
  }): SettlementPayment => {
    const newSettlement: SettlementPayment = {
      id: `stl-${Date.now().toString().slice(-6)}`,
      groupId: data.groupId,
      payerId: data.payerId,
      receiverId: data.receiverId,
      suggestedAmount: data.suggestedAmount,
      paidAmount: data.paidAmount,
      status: 'REPORTED',
      paymentMethod: data.paymentMethod,
      referenceId: data.referenceId,
      proofNote: data.proofNote,
      reportedAt: new Date().toISOString(),
    };

    setSettlements((prev) => [newSettlement, ...prev]);

    const grp = groups.find((g) => g.id === data.groupId);
    const receiverPart = grp?.participants.find(
      (p) => p.id === data.receiverId
    );
    const payerPart = grp?.participants.find(
      (p) => p.id === data.payerId
    );

    if (receiverPart?.userId) {
      pushNotification({
        userId: receiverPart.userId,
        type: 'PAYMENT_REPORTED',
        title: 'Payment Reported',
        message: `${payerPart?.name || 'Someone'} reported a payment of ${grp?.currency || '₹'}${data.paidAmount} via ${data.paymentMethod}. Please confirm or dispute.`,
        groupId: data.groupId,
        settlementId: newSettlement.id,
      });
    }

    return newSettlement;
  };

  const confirmPayment = (settlementId: string) => {
    setSettlements((prev) =>
      prev.map((s) =>
        s.id === settlementId
          ? {
              ...s,
              status: 'CONFIRMED',
              confirmedAt: new Date().toISOString(),
            }
          : s
      )
    );

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#10B981', '#6366F1', '#3B82F6', '#F59E0B'],
    });

    const stl = settlements.find((s) => s.id === settlementId);

    if (stl) {
      const grp = groups.find((g) => g.id === stl.groupId);
      const payerPart = grp?.participants.find(
        (p) => p.id === stl.payerId
      );
      const receiverPart = grp?.participants.find(
        (p) => p.id === stl.receiverId
      );

      if (payerPart?.userId) {
        pushNotification({
          userId: payerPart.userId,
          type: 'PAYMENT_CONFIRMED',
          title: 'Payment Confirmed! 🎉',
          message: `${receiverPart?.name || 'Receiver'} confirmed receipt of ${grp?.currency || '₹'}${stl.paidAmount}. Balances have been updated!`,
          groupId: stl.groupId,
          settlementId: stl.id,
        });
      }
    }
  };

  const disputePayment = (settlementId: string, reason: string) => {
    setSettlements((prev) =>
      prev.map((s) =>
        s.id === settlementId
          ? {
              ...s,
              status: 'DISPUTED',
              disputedAt: new Date().toISOString(),
              disputeReason: reason,
            }
          : s
      )
    );

    const stl = settlements.find((s) => s.id === settlementId);

    if (stl) {
      const grp = groups.find((g) => g.id === stl.groupId);
      const payerPart = grp?.participants.find(
        (p) => p.id === stl.payerId
      );

      if (payerPart?.userId) {
        pushNotification({
          userId: payerPart.userId,
          type: 'PAYMENT_DISPUTED',
          title: 'Payment Disputed ⚠️',
          message: `Your payment was flagged: "${reason}". Please review details.`,
          groupId: stl.groupId,
          settlementId: stl.id,
        });
      }
    }
  };

  // Notification actions.
  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.userId === currentUser.id ? { ...n, isRead: true } : n
      )
    );
  };

  // AI assistant.
  const sendAiQuery = async (
    query: string,
    activeGroupId?: string
  ) => {
    if (!query.trim()) return;

    const userMsg: AIMessage = {
      id: `ai-user-${Date.now()}`,
      sender: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setAiMessages((prev) => [...prev, userMsg]);
    setIsAiThinking(true);

    await new Promise((res) => setTimeout(res, 600));

    const aiRes = processAssistantQuery(
      query,
      currentUser,
      groups,
      expenses,
      settlements,
      activeGroupId
    );

    const assistantMsg: AIMessage = {
      id: `ai-bot-${Date.now()}`,
      sender: 'assistant',
      content: aiRes.answer,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      relatedData: aiRes.relatedData,
    };

    setAiMessages((prev) => [...prev, assistantMsg]);
    setIsAiThinking(false);
  };

  const clearAiChat = () => {
    setAiMessages([
      {
        id: 'ai-welcome',
        sender: 'assistant',
        content:
          'Chat cleared. Ask me any question regarding your group expenses, balances, or pending settlements!',
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
    ]);
  };

  // Calculation helpers.
  const getGroupBalances = (groupId: string): ParticipantBalance[] => {
    const grp = groups.find((g) => g.id === groupId);
    if (!grp) return [];

    return calculateGroupBalances(grp, expenses, settlements);
  };

  const getGroupSettlementSuggestions = (
    groupId: string
  ): SuggestedTransfer[] => {
    const balances = getGroupBalances(groupId);
    return generateOptimizedSettlements(balances);
  };

  const getUserNetFinancials = () => {
    let totalPaid = 0;
    let totalOwed = 0;
    let totalReceivable = 0;
    let activeCount = 0;

    for (const grp of groups) {
      if (grp.isArchived) continue;

      const myParticipant = grp.participants.find(
        (p) =>
          p.userId === currentUser.id ||
          p.name.toLowerCase() === currentUser.name.toLowerCase()
      );

      if (!myParticipant) continue;

      activeCount++;

      const balances = calculateGroupBalances(
        grp,
        expenses,
        settlements
      );

      const myBal = balances.find(
        (b) => b.participantId === myParticipant.id
      );

      if (myBal) {
        totalPaid += myBal.totalPaid;

        if (myBal.netBalance > 0.009) {
          totalReceivable += myBal.netBalance;
        } else if (myBal.netBalance < -0.009) {
          totalOwed += Math.abs(myBal.netBalance);
        }
      }
    }

    return {
      totalPaid: roundToTwo(totalPaid),
      totalOwed: roundToTwo(totalOwed),
      totalReceivable: roundToTwo(totalReceivable),
      netBalance: roundToTwo(totalReceivable - totalOwed),
      activeGroupsCount: activeCount,
    };
  };

  return (
    <AppContext.Provider
      value={{
      currentUser,
      setCurrentUser,
      isAuthLoading,
      users,
        groups,
        expenses,
        settlements,
        notifications,
        unreadNotifsCount,
        aiMessages,
        isAiThinking,
        createGroup,
         updateGroup,
        archiveGroup,
        restoreGroup,
        deleteGroup,
        addGuestToGroup,
        inviteUserToGroup,
        acceptGroupInvitation,
        declineGroupInvitation,
        addExpense,
        deleteExpense,
        reportPayment,
        confirmPayment,
        disputePayment,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        sendAiQuery,
        clearAiChat,
        getGroupBalances,
        getGroupSettlementSuggestions,
        getUserNetFinancials,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }

  return context;
};
