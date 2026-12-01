import { Group, Expense, SettlementPayment, ParticipantBalance } from '../types';
import { roundToTwo } from './money';

/**
 * Calculates net financial balances for all participants in a group.
 * Formula per Section 7 & Module 7:
 * Net balance = Total Paid - Total Expense Share + (Confirmed Settlements Sent - Confirmed Settlements Received)
 * Positive balance: Should receive money from group
 * Negative balance: Owes money to group
 * Sum of all balances equals zero.
 */
export function calculateGroupBalances(
  group: Group,
  expenses: Expense[],
  settlements: SettlementPayment[]
): ParticipantBalance[] {
  const groupExpenses = expenses.filter((e) => e.groupId === group.id);
  const groupSettlements = settlements.filter((s) => s.groupId === group.id && s.status === 'CONFIRMED');

  const balancesMap: Record<
    string,
    {
      totalPaid: number;
      totalShare: number;
      settlementsSent: number;
      settlementsReceived: number;
    }
  > = {};

  // Initialize for all participants in the group
  for (const p of group.participants) {
    balancesMap[p.id] = {
      totalPaid: 0,
      totalShare: 0,
      settlementsSent: 0,
      settlementsReceived: 0,
    };
  }

  // Calculate expense payments
  for (const exp of groupExpenses) {
    for (const payer of exp.payers) {
      if (balancesMap[payer.participantId]) {
        balancesMap[payer.participantId].totalPaid += payer.amount;
      }
    }
    // Calculate shares
    for (const split of exp.splits) {
      if (balancesMap[split.participantId]) {
        balancesMap[split.participantId].totalShare += split.shareAmount;
      }
    }
  }

  // Calculate confirmed settlements
  for (const s of groupSettlements) {
    if (balancesMap[s.payerId]) {
      balancesMap[s.payerId].settlementsSent += s.paidAmount;
    }
    if (balancesMap[s.receiverId]) {
      balancesMap[s.receiverId].settlementsReceived += s.paidAmount;
    }
  }

  // Build final balance records
  return group.participants.map((p) => {
    const data = balancesMap[p.id] || {
      totalPaid: 0,
      totalShare: 0,
      settlementsSent: 0,
      settlementsReceived: 0,
    };

    const netSettlementPaid = roundToTwo(data.settlementsSent - data.settlementsReceived);
    const netBalance = roundToTwo(data.totalPaid - data.totalShare + netSettlementPaid);

    return {
      participantId: p.id,
      name: p.name,
      avatar: p.avatar,
      isGuest: p.isGuest,
      totalPaid: roundToTwo(data.totalPaid),
      totalShare: roundToTwo(data.totalShare),
      netSettlementPaid,
      netBalance,
    };
  });
}

export interface SuggestedTransfer {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  amount: number;
}

/**
 * Deterministic Greedy Settlement Algorithm (Module 8)
 * Minimizes total number of transactions required to settle all debts in the group.
 */
export function generateOptimizedSettlements(balances: ParticipantBalance[]): SuggestedTransfer[] {
  // Separate into debtors (< 0) and creditors (> 0)
  const debtors = balances
    .filter((b) => b.netBalance < -0.009)
    .map((b) => ({ id: b.participantId, name: b.name, balance: Math.abs(b.netBalance) }))
    .sort((a, b) => b.balance - a.balance); // Largest debt first

  const creditors = balances
    .filter((b) => b.netBalance > 0.009)
    .map((b) => ({ id: b.participantId, name: b.name, balance: b.netBalance }))
    .sort((a, b) => b.balance - a.balance); // Largest credit first

  const transfers: SuggestedTransfer[] = [];

  let dIndex = 0;
  let cIndex = 0;

  while (dIndex < debtors.length && cIndex < creditors.length) {
    const debtor = debtors[dIndex];
    const creditor = creditors[cIndex];

    const transferAmount = roundToTwo(Math.min(debtor.balance, creditor.balance));

    if (transferAmount > 0) {
      transfers.push({
        fromId: debtor.id,
        fromName: debtor.name,
        toId: creditor.id,
        toName: creditor.name,
        amount: transferAmount,
      });

      debtor.balance = roundToTwo(debtor.balance - transferAmount);
      creditor.balance = roundToTwo(creditor.balance - transferAmount);
    }

    if (debtor.balance < 0.01) {
      dIndex++;
    }
    if (creditor.balance < 0.01) {
      cIndex++;
    }
  }

  return transfers;
}
