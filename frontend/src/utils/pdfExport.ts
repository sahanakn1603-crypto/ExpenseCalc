import jsPDF from 'jspdf';
import autoTable, { CellHookData } from 'jspdf-autotable';
import { Group, ParticipantBalance, Expense, SettlementPayment } from '../types';
import { formatMoney } from './money';
import { SuggestedTransfer } from './settlement';

// PDF-specific money formatter
const pdfMoney = (amount: number): string => {
  const rounded = Math.round((amount + Number.EPSILON) * 100) / 100;
  return `INR ${rounded.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

// Remove emojis and other characters that jsPDF's built-in Helvetica cannot draw
const pdfText = (text: string | undefined, fallback = ''): string =>
  (text || '')
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .replace(/[^\x20-\x7E\u00A1-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022]/g, '')
    .replace(/ {2,}/g, ' ')
    .trim() || fallback;

// Give each table header the same horizontal alignment as its column
const alignHeader =
  (aligns: Record<number, 'center' | 'right'>) => (data: CellHookData) => {
    const halign = aligns[data.column.index];
    if (data.section === 'head' && halign) {
      data.cell.styles.halign = halign;
    }
  };

// Draw Fairshare logo, AI badge and branding in PDF header
function drawFairshareBranding(
  doc: jsPDF,
  reportLabel: string,
  generatedText: string
) {
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 42, 'F');

  // Overlapping rings
  doc.setDrawColor(96, 165, 250);
  doc.setLineWidth(2.2);
  doc.circle(18, 14, 6, 'S');

  doc.setDrawColor(52, 211, 153);
  doc.circle(24, 14, 6, 'S');

  // Fairshare name
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('Fairshare', 34, 16);

  // AI badge
  doc.setFillColor(219, 234, 254);
  doc.roundedRect(76, 8, 15, 10, 3, 3, 'F');

  doc.setTextColor(37, 99, 235);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('AI', 83.5, 13, { align: 'center', baseline: 'middle' });

  // Tagline
  doc.setTextColor(203, 213, 225);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Smart Bill Settlement & Expense Engine', 34, 25);

  // Report label
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8);
  doc.text(reportLabel, 34, 32);
  doc.text(generatedText, 34, 37);
}

/**
 * Generates a professional financial PDF report for a group.
 */
export function generateGroupReportPDF(
  group: Group,
  balances: ParticipantBalance[],
  expenses: Expense[],
  suggestions: SuggestedTransfer[],
  settlements: SettlementPayment[]
) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const currency = group.currency || 'INR ';
  const totalSpent = expenses.reduce(
    (sum, e) => sum + e.totalAmount,
    0
  );

  // 1. Fairshare Branding Header
  drawFairshareBranding(
    doc,
    'Official Group Financial Statement',
    `Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`
  );

  // 2. Group Meta Box
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 46, 182, 24, 3, 3, 'F');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(pdfText(group.name, 'Group'), 18, 54);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);

  doc.text(
`Category: ${pdfText(group.category)}  |  Total Members: ${group.participants.length}  |  Currency: ${pdfText(group.currency, 'INR')}`,
    18,
    60
  );

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(37, 99, 235);
  doc.text(
  `Total Expenditure: ${pdfMoney(totalSpent)}`,
  18,
  66
);

  let currentY = 78;

  // 3. Participant Balances
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('1. Participant Balances & Net Equity', 14, currentY);

  currentY += 4;

  const balanceRows = balances.map((b) => [
  pdfText(b.name, 'Member') + (b.isGuest ? ' (Guest)' : ''),
  pdfMoney(b.totalPaid),
  pdfMoney(b.totalShare),
  b.netSettlementPaid !== 0
    ? pdfMoney(b.netSettlementPaid)
    : '-',
  (b.netBalance > 0 ? '+' : '') + pdfMoney(b.netBalance),
  b.netBalance > 0.009
    ? 'Receivable'
    : b.netBalance < -0.009
      ? 'Owes'
      : 'Settled',
]);

  autoTable(doc, {
    startY: currentY,
    head: [
      [
        'Participant',
        'Total Paid',
        'Expense Share',
        'Settlements',
        'Net Balance',
        'Status',
      ],
    ],
    body: balanceRows,
    theme: 'striped',
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [30, 41, 59],
    },
    columnStyles: {
      1: { halign: 'right' },
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right', fontStyle: 'bold' },
      5: { halign: 'center' },
    },
    didParseCell: alignHeader({ 1: 'right', 2: 'right', 3: 'right', 4: 'right', 5: 'center' }),
    margin: { left: 14, right: 14 },
  });

  // @ts-ignore
  currentY = doc.lastAutoTable.finalY + 12;

  // 4. Recommended Settlement Paths
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);

  doc.text(
    '2. Recommended Greedy Settlement Paths (Minimum Transfers)',
    14,
    currentY
  );

  currentY += 4;

  const suggestionRows =
  suggestions.length > 0
    ? suggestions.map((s, idx) => [
        `#${idx + 1}`,
        pdfText(s.fromName, 'Member'),
        pdfText(s.toName, 'Member'),
        pdfMoney(s.amount),
        'Greedy Optimized',
      ])
    : [['-', 'All accounts settled', '-', pdfMoney(0), 'Complete']];

  autoTable(doc, {
    startY: currentY,
    head: [
      [
        'Ref',
        'Debtor (Pays)',
        'Receiver (Gets)',
        'Transfer Amount',
        'Algorithm Plan',
      ],
    ],
    body: suggestionRows,
    theme: 'grid',
    headStyles: {
      fillColor: [16, 185, 129],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [30, 41, 59],
    },
    columnStyles: {
      3: { halign: 'right', fontStyle: 'bold' },
      4: { halign: 'center' },
    },
    didParseCell: alignHeader({ 3: 'right', 4: 'center' }),
    margin: { left: 14, right: 14 },
  });

  // @ts-ignore
  currentY = doc.lastAutoTable.finalY + 12;

  // 5. Recorded Expenses
  if (currentY > 230) {
    doc.addPage();
    currentY = 20;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('3. Recorded Expenses Itemization', 14, currentY);

  currentY += 4;

  const expenseRows = expenses.map((e) => {
    const payer = group.participants.find(
      (p) => p.id === e.payers[0]?.participantId
    );

    return [
      e.date,
      pdfText(e.title, 'Expense'),
      pdfText(e.category),
      pdfText(payer?.name, 'Someone'),
      e.splitMethod,
      pdfMoney(e.totalAmount),
    ];
  });

  autoTable(doc, {
    startY: currentY,
    head: [
      [
        'Date',
        'Description',
        'Category',
        'Paid By',
        'Split Rule',
        'Total Amount',
      ],
    ],
    body: expenseRows,
    theme: 'striped',
    headStyles: {
      fillColor: [79, 70, 229],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [30, 41, 59],
    },
    columnStyles: {
      5: { halign: 'right', fontStyle: 'bold' },
    },
    didParseCell: alignHeader({ 5: 'right' }),
    margin: { left: 14, right: 14 },
  });

  // Footer on all pages
  const pageCount = doc.internal.pages.length - 1;

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);

    doc.text(
      `Fairshare AI  |  Page ${i} of ${pageCount}`,
      14,
      290
    );
  }

  // Download PDF
  const cleanFilename = `${group.name.replace(/[^a-zA-Z0-9_-]/g, '_')}_Financial_Statement.pdf`;

  doc.save(cleanFilename);
}

/**
 * Generates a consolidated cross-group or filtered financial report.
 */
export function generateConsolidatedReportPDF(
  expenses: Expense[],
  groups: Group[],
  selectedGroupId: string = 'ALL'
) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const totalSpent = expenses.reduce(
    (sum, e) => sum + e.totalAmount,
    0
  );

  const targetGroup =
    selectedGroupId !== 'ALL'
      ? groups.find((g) => g.id === selectedGroupId)
      : null;

  const targetName = targetGroup ? pdfText(targetGroup.name, 'Group') : '';

  const title = targetGroup
    ? `${targetName} — Expense Summary`
    : 'Consolidated Expense Report';

  // 1. Fairshare Branding Header
  drawFairshareBranding(
    doc,
    'Analytics & Financial Report',
    `Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()} | Filter: ${targetGroup ? targetName : 'All Groups'}`
  );

  // 2. Summary Box
  doc.setFillColor(243, 244, 246);
  doc.roundedRect(14, 44, 182, 24, 3, 3, 'F');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(title, 18, 52);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);

  doc.text(
    `Total Transactions: ${expenses.length}  |  Scope: ${selectedGroupId === 'ALL' ? `${groups.length} Groups` : 'Single Group'}`,
    18,
    58
  );

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(79, 70, 229);
  doc.text(`Aggregate Expenditure: ${pdfMoney(totalSpent)}`, 18, 64);

  let currentY = 76;

  // 3. Category Breakdown
  const catMap: Record<string, number> = {};

  expenses.forEach((e) => {
    catMap[e.category] = (catMap[e.category] || 0) + e.totalAmount;
  });

  const catRows = Object.entries(catMap).map(([cat, amt]) => [
    pdfText(cat),
    expenses.filter((e) => e.category === cat).length.toString(),
    pdfMoney(amt),
    `${((amt / (totalSpent || 1)) * 100).toFixed(1)}%`,
  ]);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('1. Category Distribution Breakdown', 14, currentY);

  currentY += 4;

  autoTable(doc, {
    startY: currentY,
    head: [['Category', 'Count', 'Total Amount', 'Percentage']],
    body: catRows,
    theme: 'striped',

    headStyles: {
      fillColor: [99, 102, 241],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },

    bodyStyles: {
      fontSize: 8,
      textColor: [30, 41, 59],
    },

    columnStyles: {
      0: { cellWidth: 62 },
      1: { cellWidth: 30, halign: 'center' },
      2: { cellWidth: 50, halign: 'right', fontStyle: 'bold' },
      3: { cellWidth: 40, halign: 'right' },
    },

    didParseCell: alignHeader({ 1: 'center', 2: 'right', 3: 'right' }),
    margin: { left: 14, right: 14 },
  });

  // @ts-ignore
  currentY = doc.lastAutoTable.finalY + 10;

  // 4. Itemized Transactions Heading
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('2. Itemized Transactions', 14, currentY);

  currentY += 4;

  // Itemized transaction data
  const expenseRows = expenses.map((e) => {
    const grp = groups.find((g) => g.id === e.groupId);

    return [
      e.date,
      pdfText(grp?.name, 'Group'),
      pdfText(e.title, 'Expense'),
      pdfText(e.category),
      e.splitMethod,
      pdfMoney(e.totalAmount),
    ];
  });

  // Itemized Transactions Table
  autoTable(doc, {
    startY: currentY,
    head: [['Date', 'Group', 'Title', 'Category', 'Split Type', 'Amount']],
    body: expenseRows,
    theme: 'striped',

    headStyles: {
      fillColor: [124, 58, 237],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },

    bodyStyles: {
      fontSize: 7.5,
      textColor: [30, 41, 59],
      cellPadding: 2,
    },

    // Widths add up to 182mm (A4 width minus the 14mm margins)
    columnStyles: {
      0: { cellWidth: 20 },
      1: { cellWidth: 40, overflow: 'linebreak' },
      2: { cellWidth: 44, overflow: 'linebreak' },
      3: { cellWidth: 25 },
      4: { cellWidth: 25 },
      5: { cellWidth: 28, halign: 'right', fontStyle: 'bold' },
    },

    didParseCell: alignHeader({ 5: 'right' }),
    margin: { left: 14, right: 14 },
  });

  // Footer on all pages
  const pageCount = doc.internal.pages.length - 1;

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);

    doc.text(
      `Fairshare AI Analytics  |  Page ${i} of ${pageCount}`,
      14,
      290
    );
  }

  // Download PDF
  const filename = `${title.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;

  doc.save(filename);
}