export type UserRole = 'USER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar: string;
  role: UserRole;
  createdAt: string;
  age?: number;
  gender?: string;
}

export type ParticipantRole = 'admin' | 'member';
export type ParticipantStatus = 'active' | 'invited' | 'declined';

export interface Participant {
  id: string; // Unified participant ID in the group
  userId?: string; // If registered user
  name: string;
  email?: string;
  phone?: string;
  avatar: string;
  isGuest: boolean;
  role: ParticipantRole;
  status: ParticipantStatus;
  joinedAt: string;
}

export type GroupCategory = 'Trip' | 'Roommates' | 'Dinner & Parties' | 'Project' | 'Family' | 'Event' | 'Other';

export interface Group {
  id: string;
  name: string;
  description: string;
  category: GroupCategory;
  currency: string;
  bannerColor: string;
  coverImage?: string;
  createdAt: string;
  createdBy: string;
  participants: Participant[];
  isArchived: boolean;
}

export type ExpenseCategory = 
  | 'Food' 
  | 'Accommodation' 
  | 'Transport' 
  | 'Shopping' 
  | 'Entertainment' 
  | 'Groceries' 
  | 'Utilities' 
  | 'Travel' 
  | 'Other';

export type SplitMethod = 'EQUAL' | 'EXACT' | 'PERCENTAGE';

export interface PayerShare {
  participantId: string;
  amount: number;
}

export interface SplitShare {
  participantId: string;
  shareAmount: number;
  percentage?: number;
}

export interface Expense {
  id: string;
  groupId: string;
  title: string;
  description?: string;
  totalAmount: number;
  category: ExpenseCategory;
  splitMethod: SplitMethod;
  payers: PayerShare[];
  splits: SplitShare[];
  date: string;
  createdAt: string;
  receiptUrl?: string;
  notes?: string;
  createdById: string;
}

export interface ParticipantBalance {
  participantId: string;
  name: string;
  avatar: string;
  isGuest: boolean;
  totalPaid: number;
  totalShare: number;
  netSettlementPaid: number; // sent - received from confirmed settlements
  netBalance: number; // totalPaid - totalShare + netSettlementPaid (+ means receivable, - means owes)
}

export type SettlementStatus = 'PENDING' | 'REPORTED' | 'CONFIRMED' | 'DISPUTED';

export interface SettlementPayment {
  id: string;
  groupId: string;
  payerId: string; // Participant who owes and pays
  receiverId: string; // Participant who should receive
  suggestedAmount: number;
  paidAmount: number;
  status: SettlementStatus;
  paymentMethod?: string;
  referenceId?: string;
  reportedAt?: string;
  confirmedAt?: string;
  disputedAt?: string;
  disputeReason?: string;
  proofNote?: string;
}

export type NotificationType =
  | 'EXPENSE_ADDED'
  | 'EXPENSE_UPDATED'
  | 'PAYMENT_REPORTED'
  | 'PAYMENT_CONFIRMED'
  | 'PAYMENT_DISPUTED'
  | 'SETTLEMENT_SUGGESTION'
  | 'GROUP_INVITE';

export interface NotificationItem {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  groupId?: string;
  expenseId?: string;
  settlementId?: string;
}

export interface AIMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
  relatedData?: {
    groupId?: string;
    groupName?: string;
    category?: string;
    amount?: number;
    breakdown?: { label: string; value: string | number }[];
    actions?: { label: string; actionType: string; payload?: any }[];
  };
}
