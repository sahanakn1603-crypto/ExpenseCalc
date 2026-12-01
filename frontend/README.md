# EquiSplit AI — Automated Expense Splitter & Group Bill Settlement Web Tool
## Modern Full-Stack Fintech Frontend with AI-Powered Expense Assistant

---

## 🌟 Executive Overview & Design System

**EquiSplit AI** is a modern, high-aesthetic fintech web application built to solve shared expense tracking, group bill splitting, and debt settlement with mathematical precision and conversational AI.

Unlike traditional academic or basic Bootstrap templates, this UI is engineered with a **clean, trendy fintech design language** inspired by Linear, Stripe, and Mercury:
- **Palette**: Deep slate/midnight navy surfaces, crisp white cards, electric indigo brand accents (`#6366f1`), vibrant emerald (`#10b981`) for positive balances and savings, amber/coral (`#f59e0b` / `#ef4444`) for debts and disputes.
- **Typography**: Inter system font with tight tracking, bold financial figures, and monospace tabular currency numerals.
- **Micro-Interactions**: Particle celebration confetti on payment confirmation, subtle ambient glows, responsive mobile navigation, and live calculation validation meters.

---

## 🚀 Key Modules & Feature Implementation

### 1. Interactive Landing Page (Module 1)
- **Fintech Hero**: Sleek product overview, live feature badges, ambient glow effects.
- **Live Sandbox Calculator**: Visitors can interactively slide amounts (e.g. ₹4,000 to ₹20,000), toggle participant counts, switch between Equal and Weighted splits, and view real-time settlement breakdowns directly on the landing page!
- **Feature Showcase & CTA**: Highlights Greedy Settlement, Guest Support, AI Assistant, and zero floating-point error guarantee.

### 2. Multi-Persona Switcher (Module 2)
- Built-in instant **Persona Switcher** in the navigation header:
  - **Shubha** (Creditor: owed money in the Goa trip)
  - **Rahul** (Debtor: owes money in the Goa trip)
  - **Priya** (Debtor: owes money in the Goa trip)
  - **Amit** (Settled: net balance ₹0.00)
  - **Administrator** (Website Admin view)
- Enables evaluators to test both sides of payment reporting and receiver confirmation seamlessly without opening incognito tabs or logging out!

### 3. Personal Dashboard (Module 3)
- **Financial KPI Cards**: Net Financial Balance, You Are Owed (Emerald), You Owe (Amber), and Total Spent.
- **Actionable Pending Payment Alerts**: Prominently displays payments waiting for current user's approval with one-click "Confirm Receipt".
- **Spending Trend Curve**: Interactive Recharts area chart plotting monthly group expenditure.
- **Settlement Recommendations Bar**: Quick greedy transfers with "I Have Paid" triggers.
- **Recent Group Expenses Feed**: Live transaction table.

### 4. Group Management & Frictionless Guest Participants (Module 4)
- **Create Group Modal**: Name, description, category (Trip, Roommates, Dinner, Project, Family), currency selector, custom banner gradient picker, and initial members selector.
- **Guest Participant Support (Module 4.2)**: Add participants by name, phone number, and optional email without forcing them to register. Guests participate identically in all splits, balances, and reports, and their history is claimable upon later registration.
- **Invite Registered Members**: Search and invite registered users with duplicate prevention.

### 5. Multi-Method Expense Splitting Engine (Modules 5 & 6)
- Comprehensive **Add Expense Modal**:
  - **Equal Split**: Selectable participant checkboxes, dynamic `₹X / participant` live preview.
  - **Custom Amount Split**: Custom inputs per participant with live validation status: `Remaining: ₹0.00 / Exact Match` (Green) or `Unallocated: ₹X` (Amber alert).
  - **Percentage Split**: Individual percentage inputs with live `Total: 100%` validation.
  - **Category Picker**: Food, Accommodation, Transport, Shopping, Entertainment, Groceries, Utilities, Travel, Other with dedicated icons.
  - **Multi-Payer Architecture**: Separate concepts for who paid and who shares the expense.

### 6. Balance Calculation & Greedy Settlement Optimization (Modules 7 & 8)
- **Verified Balance Ledger**:
  $$\text{Net Balance} = \text{Total Paid} - \text{Total Share} + (\text{Confirmed Settlements Sent} - \text{Confirmed Settlements Received})$$
  - Sum of all net balances strictly equals ₹0.00.
  - Clear color coding: Positive balances are green (receivable), negative balances are red (payable).
- **Deterministic Greedy Settlement Algorithm**:
  - Automatically matches largest debtor with largest creditor, minimizing the total number of transactions needed to settle all accounts.

### 7. Payment Reporting & Confirmation Workflow (Module 9)
- **"I Have Paid" Modal**: Debtor reports simulated payment with channel (UPI GPay/PhonePe, Bank Transfer, Cash), reference UTR, and optional note.
- **Receiver Confirmation**: Receiver verifies and clicks "Confirm Receipt" (triggers celebratory canvas confetti) or "Dispute" with a reason.
- Only confirmed payments update the official net balances!

### 8. AI Expense Assistant (Module 11)
- Context-aware natural language assistant accessible via the header or floating trigger:
  - *"Who owes me money?"*
  - *"What do I owe?"*
  - *"How much did we spend on food?"*
  - *"What payments are pending?"*
  - *"Show biggest expenses in Goa Trip"*
- Calculates verified answers directly from real application data and renders conversational explanations with structured interactive cards and deep-link navigation buttons.

### 9. Visual Analytics & Printable PDF Reports (Modules 12 & 13)
- **Category Spending Donut Chart** (Recharts).
- **Participant Paid Upfront vs Fair Share Comparative Bar Chart**.
- **Historical Monthly Trajectory Chart**.
- **Printable / PDF Statement**: Certified financial statement preview with clean print stylesheet (`window.print()`).

### 10. Notification Center (Module 10)
- In-app notification drawer + dedicated Notification Center page.
- Real-time simulated alerts on expense creation, payment reporting, settlement suggestions, and disputes.
- Filter by All / Unread, Mark all as read, and direct link navigation.

### 11. Website Administration (Module 15)
- Separate administrative view for platform administrators:
  - Metrics: Total users, total groups, cumulative transaction volume, settlement pipeline.
  - User accounts governance with one-click **Activate / Suspend** controls.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Framework** | React 19 + TypeScript |
| **Tooling** | Vite 8 + PostCSS + Tailwind CSS v3 |
| **Styling** | Tailwind CSS with custom fintech design tokens |
| **Routing** | React Router DOM v7 |
| **Charts** | Recharts (Responsive area, donut, and comparative bar charts) |
| **Icons** | Lucide React |
| **Celebrations** | Canvas Confetti |

---

## 💻 Running the Application Locally

```bash
# Navigate to the frontend directory
cd C:\Users\shubh\.gemini\antigravity\scratch\expense-splitter-frontend

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```
