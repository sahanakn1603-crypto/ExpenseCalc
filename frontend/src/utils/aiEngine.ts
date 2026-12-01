import { Group, Expense, SettlementPayment, User } from '../types';
import { calculateGroupBalances } from './settlement';
import { formatMoney } from './money';

export interface AIResponse {
  answer: string;
  relatedData?: {
    groupName?: string;
    groupId?: string;
    category?: string;
    amount?: number;
    breakdown?: { label: string; value: string | number }[];
    actions?: { label: string; actionType: string; payload?: any }[];
  };
}

/**
 * Intelligent client-side AI Financial Assistant query processor
 * Reads real application state, calculates verified figures, and synthesizes
 * high-clarity natural language answers per Module 11 requirements.
 */
export function processAssistantQuery(
  query: string,
  currentUser: User,
  groups: Group[],
  expenses: Expense[],
  settlements: SettlementPayment[],
  activeGroupId?: string
): AIResponse {
  const q = query.toLowerCase().trim();

  // Scope to groups user belongs to
  const userGroups = groups.filter((g) =>
    g.participants.some((p) => p.userId === currentUser.id || p.name.toLowerCase() === currentUser.name.toLowerCase())
  );

  const targetGroup = activeGroupId
    ? groups.find((g) => g.id === activeGroupId)
    : userGroups.find((g) => q.includes(g.name.toLowerCase())) || userGroups[0];

  // 1. "Who owes me money?" / "Who owes what?" / "Who owes"
  if (q.includes('who owes') || q.includes('owe me') || q.includes('receive from')) {
    const receivables: { groupName: string; debtorName: string; amount: number }[] = [];

    for (const grp of userGroups) {
      const myPart = grp.participants.find(
        (p) => p.userId === currentUser.id || p.name.toLowerCase() === currentUser.name.toLowerCase()
      );
      if (!myPart) continue;

      const balances = calculateGroupBalances(grp, expenses, settlements);
      const myBal = balances.find((b) => b.participantId === myPart.id);

      if (myBal && myBal.netBalance > 0.01) {
        // Find who has negative balances
        const debtors = balances.filter((b) => b.netBalance < -0.01);
        debtors.forEach((d) => {
          receivables.push({
            groupName: grp.name,
            debtorName: d.name,
            amount: Math.min(Math.abs(d.netBalance), myBal.netBalance),
          });
        });
      }
    }

    if (receivables.length === 0) {
      return {
        answer: `Great news, ${currentUser.name}! Nobody currently owes you any money across your active groups. All balances are settled or you are balanced.`,
      };
    }

    const totalRec = receivables.reduce((sum, r) => sum + r.amount, 0);
    const breakdown = receivables.map((r) => ({
      label: `${r.debtorName} (${r.groupName})`,
      value: formatMoney(r.amount),
    }));

    return {
      answer: `Based on current confirmed settlement records, you are owed a total of ${formatMoney(totalRec)}. Here is who owes you:`,
      relatedData: {
        breakdown,
        actions: [{ label: 'View Settlements', actionType: 'NAVIGATE', payload: '/settlements' }],
      },
    };
  }

  // 2. "How much do I owe?" / "What do I owe"
  if (q.includes('do i owe') || q.includes('how much i owe') || q.includes('my debt') || q.includes('outstanding balance')) {
    const debts: { groupName: string; amount: number }[] = [];
    let totalDebt = 0;

    for (const grp of userGroups) {
      const myPart = grp.participants.find(
        (p) => p.userId === currentUser.id || p.name.toLowerCase() === currentUser.name.toLowerCase()
      );
      if (!myPart) continue;

      const balances = calculateGroupBalances(grp, expenses, settlements);
      const myBal = balances.find((b) => b.participantId === myPart.id);

      if (myBal && myBal.netBalance < -0.01) {
        debts.push({
          groupName: grp.name,
          amount: Math.abs(myBal.netBalance),
        });
        totalDebt += Math.abs(myBal.netBalance);
      }
    }

    if (debts.length === 0) {
      return {
        answer: `You do not owe anything right now! Your net balance is clear across all groups.`,
      };
    }

    return {
      answer: `You currently have an outstanding payable balance of ${formatMoney(totalDebt)} across your groups.`,
      relatedData: {
        amount: totalDebt,
        breakdown: debts.map((d) => ({
          label: d.groupName,
          value: formatMoney(d.amount),
        })),
        actions: [{ label: 'Pay & Settle Up', actionType: 'NAVIGATE', payload: '/settlements' }],
      },
    };
  }

  // 3. Category queries: "How much did we spend on hotels / food / transport / accommodation"
  const categories: string[] = ['Food', 'Accommodation', 'Transport', 'Shopping', 'Entertainment', 'Groceries', 'Utilities', 'Travel'];
  const matchedCat = categories.find((cat) => q.includes(cat.toLowerCase()) || (cat === 'Accommodation' && q.includes('hotel')));

  if (matchedCat) {
    const relevantExpenses = expenses.filter((e) => {
      const matchGrp = targetGroup ? e.groupId === targetGroup.id : true;
      const isCat = matchedCat === 'Accommodation' 
        ? e.category === 'Accommodation' || e.category.toLowerCase().includes('hotel')
        : e.category.toLowerCase() === matchedCat.toLowerCase();
      return matchGrp && isCat;
    });

    const totalCategorySpent = relevantExpenses.reduce((sum, e) => sum + e.totalAmount, 0);

    return {
      answer: targetGroup
        ? `In "${targetGroup.name}", your group recorded ${formatMoney(totalCategorySpent)} in ${matchedCat} across ${relevantExpenses.length} expense entries.`
        : `Across all groups, you have recorded ${formatMoney(totalCategorySpent)} spent on ${matchedCat}.`,
      relatedData: {
        category: matchedCat,
        amount: totalCategorySpent,
        groupName: targetGroup?.name,
        breakdown: relevantExpenses.map((e) => ({
          label: e.title,
          value: formatMoney(e.totalAmount),
        })),
      },
    };
  }

  // 4. "Biggest expenses" / "Largest expenses"
  if (q.includes('biggest') || q.includes('largest') || q.includes('top expenses')) {
    const relevantExp = expenses
      .filter((e) => (targetGroup ? e.groupId === targetGroup.id : true))
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, 5);

    return {
      answer: targetGroup
        ? `Here are the largest expenses recorded in "${targetGroup.name}":`
        : `Here are your largest recorded group expenses:`,
      relatedData: {
        breakdown: relevantExp.map((e) => ({
          label: `${e.title} (${e.category})`,
          value: formatMoney(e.totalAmount),
        })),
      },
    };
  }

  // 5. "Pending payments" / "Settlements pending"
  if (q.includes('pending') || q.includes('unsettled') || q.includes('payment status')) {
    const pendingSettlements = settlements.filter(
      (s) => s.status === 'PENDING' || s.status === 'REPORTED'
    );

    if (pendingSettlements.length === 0) {
      return {
        answer: 'All reported payments have been verified and confirmed! There are no pending payment approvals.',
      };
    }

    return {
      answer: `There are currently ${pendingSettlements.length} payments pending confirmation or reporting.`,
      relatedData: {
        breakdown: pendingSettlements.map((s) => ({
          label: `Payment #${s.id.slice(-4)} (${s.status})`,
          value: formatMoney(s.suggestedAmount),
        })),
        actions: [{ label: 'Open Settlements', actionType: 'NAVIGATE', payload: '/settlements' }],
      },
    };
  }

  // 6. Group spending summary: "How much did we spend in Goa Trip?"
  if (targetGroup && (q.includes('spend') || q.includes('total') || q.includes('summary'))) {
    const grpExpenses = expenses.filter((e) => e.groupId === targetGroup.id);
    const totalGrpSpent = grpExpenses.reduce((sum, e) => sum + e.totalAmount, 0);

    return {
      answer: `The total recorded expenditure for "${targetGroup.name}" is ${formatMoney(totalGrpSpent)} across ${grpExpenses.length} expenses.`,
      relatedData: {
        groupName: targetGroup.name,
        groupId: targetGroup.id,
        amount: totalGrpSpent,
        breakdown: [
          { label: 'Total Expenses', value: grpExpenses.length },
          { label: 'Active Members', value: targetGroup.participants.length },
          { label: 'Total Volume', value: formatMoney(totalGrpSpent) },
        ],
        actions: [{ label: `View ${targetGroup.name}`, actionType: 'NAVIGATE', payload: `/groups/${targetGroup.id}` }],
      },
    };
  }

  // Fallback friendly default
  return {
    answer: `I can help you review balances, category spending, group totals, pending payments, or individual debts. Try asking: "Who owes me money?", "How much did we spend on food?", or "What are our biggest expenses?".`,
  };
}
