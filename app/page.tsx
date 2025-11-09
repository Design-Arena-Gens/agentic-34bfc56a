"use client";

import { useMemo, useState } from "react";

type Expense = {
  id: number;
  date: string;
  category: string;
  merchant: string;
  amount: number;
  paymentMethod: string;
  essential: boolean;
  note?: string;
};

const expenses: Expense[] = [
  {
    id: 1,
    date: "2024-03-05",
    category: "Groceries",
    merchant: "Fresh Farm Market",
    amount: 86.34,
    paymentMethod: "Visa",
    essential: true
  },
  {
    id: 2,
    date: "2024-03-08",
    category: "Transportation",
    merchant: "City Metro",
    amount: 45.0,
    paymentMethod: "Transit Card",
    essential: true
  },
  {
    id: 3,
    date: "2024-03-12",
    category: "Dining Out",
    merchant: "Pasta Corner",
    amount: 32.48,
    paymentMethod: "Visa",
    essential: false
  },
  {
    id: 4,
    date: "2024-03-15",
    category: "Entertainment",
    merchant: "Indie Cinema",
    amount: 28.5,
    paymentMethod: "Mastercard",
    essential: false
  },
  {
    id: 5,
    date: "2024-03-18",
    category: "Utilities",
    merchant: "Grid Energy",
    amount: 124.87,
    paymentMethod: "Auto-debit",
    essential: true
  },
  {
    id: 6,
    date: "2024-03-20",
    category: "Health",
    merchant: "PharmaCare",
    amount: 56.21,
    paymentMethod: "Visa",
    essential: true
  },
  {
    id: 7,
    date: "2024-03-22",
    category: "Subscriptions",
    merchant: "StreamPlus",
    amount: 17.99,
    paymentMethod: "Visa",
    essential: false
  },
  {
    id: 8,
    date: "2024-04-01",
    category: "Groceries",
    merchant: "Fresh Farm Market",
    amount: 92.11,
    paymentMethod: "Visa",
    essential: true
  },
  {
    id: 9,
    date: "2024-04-04",
    category: "Transportation",
    merchant: "City Metro",
    amount: 45.0,
    paymentMethod: "Transit Card",
    essential: true
  },
  {
    id: 10,
    date: "2024-04-06",
    category: "Dining Out",
    merchant: "Sushi Bento",
    amount: 48.65,
    paymentMethod: "Visa",
    essential: false
  },
  {
    id: 11,
    date: "2024-04-10",
    category: "Home",
    merchant: "Home Supplies Co.",
    amount: 83.45,
    paymentMethod: "Visa",
    essential: true
  },
  {
    id: 12,
    date: "2024-04-14",
    category: "Utilities",
    merchant: "Grid Energy",
    amount: 121.6,
    paymentMethod: "Auto-debit",
    essential: true
  },
  {
    id: 13,
    date: "2024-04-16",
    category: "Dining Out",
    merchant: "Urban Coffee",
    amount: 14.2,
    paymentMethod: "Visa",
    essential: false,
    note: "Meeting with Alex"
  },
  {
    id: 14,
    date: "2024-04-22",
    category: "Health",
    merchant: "Green Clinic",
    amount: 68.4,
    paymentMethod: "Visa",
    essential: true
  },
  {
    id: 15,
    date: "2024-04-25",
    category: "Miscellaneous",
    merchant: "Gift Shop",
    amount: 29.99,
    paymentMethod: "Visa",
    essential: false
  }
];

const DASHBOARD_BUDGET = 1500;

const getMonthKey = (isoDate: string) => {
  const date = new Date(isoDate);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
};

const formatCurrency = (value: number) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD" });

const formatMonthLabel = (monthKey: string) => {
  const [year, month] = monthKey.split("-");
  const date = new Date(Number(year), Number(month) - 1);
  return date.toLocaleString("en-US", { month: "long", year: "numeric" });
};

const monthOptions = Array.from(
  new Set(expenses.map((expense) => getMonthKey(expense.date)))
).sort((a, b) => (a > b ? -1 : 1));

const categoryPalette: Record<string, string> = {
  Groceries: "var(--accent-green)",
  Transportation: "var(--accent-blue)",
  "Dining Out": "var(--accent-yellow)",
  Entertainment: "var(--accent-purple)",
  Utilities: "var(--accent-orange)",
  Health: "var(--accent-teal)",
  Subscriptions: "var(--accent-pink)",
  Home: "var(--accent-brown)",
  Miscellaneous: "var(--accent-slate)"
};

export default function Page() {
  const [selectedMonth, setSelectedMonth] = useState<string>("all");
  const [showEssentialsOnly, setShowEssentialsOnly] = useState(false);

  const visibleExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      if (selectedMonth !== "all" && getMonthKey(expense.date) !== selectedMonth) {
        return false;
      }
      if (showEssentialsOnly && !expense.essential) {
        return false;
      }
      return true;
    });
  }, [selectedMonth, showEssentialsOnly]);

  const summary = useMemo(() => {
    const total = visibleExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const essentialTotal = visibleExpenses
      .filter((expense) => expense.essential)
      .reduce((sum, expense) => sum + expense.amount, 0);
    const discretionaryTotal = total - essentialTotal;

    const byCategory = visibleExpenses.reduce<Record<string, number>>((acc, expense) => {
      acc[expense.category] = (acc[expense.category] ?? 0) + expense.amount;
      return acc;
    }, {});

    const spendingTrend = monthOptions
      .slice()
      .reverse()
      .map((monthKey) => {
        const monthTotal = expenses
          .filter((expense) => getMonthKey(expense.date) === monthKey)
          .reduce((sum, expense) => sum + expense.amount, 0);
        return { monthKey, amount: monthTotal };
      });

    const averageDailySpend = (() => {
      const uniqueDays = new Set(visibleExpenses.map((expense) => expense.date));
      if (uniqueDays.size === 0) {
        return 0;
      }
      return total / uniqueDays.size;
    })();

    const topCategory = Object.entries(byCategory)
      .sort(([, a], [, b]) => b - a)
      .at(0);

    return {
      total,
      essentialTotal,
      discretionaryTotal,
      byCategory,
      spendingTrend,
      averageDailySpend,
      topCategory
    };
  }, [visibleExpenses]);

  return (
    <main className="page">
      <header className="page__header">
        <div>
          <h1>Expense Dashboard</h1>
          <p className="page__subtitle">
            Track recent spending, spot trends, and understand where your money goes.
          </p>
        </div>
        <div className="page__filters">
          <label className="field">
            <span>Month</span>
            <select value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)}>
              <option value="all">All months</option>
              {monthOptions.map((monthKey) => (
                <option key={monthKey} value={monthKey}>
                  {formatMonthLabel(monthKey)}
                </option>
              ))}
            </select>
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={showEssentialsOnly}
              onChange={(event) => setShowEssentialsOnly(event.target.checked)}
            />
            <span>Essential only</span>
          </label>
        </div>
      </header>

      <section className="grid">
        <article className="card">
          <h2>Total Spent</h2>
          <p className="figure">{formatCurrency(summary.total)}</p>
          <div className="progress">
            <div
              className="progress__bar"
              style={{ width: `${Math.min((summary.total / DASHBOARD_BUDGET) * 100, 100)}%` }}
            />
          </div>
          <p className="caption">
            Budget: {formatCurrency(DASHBOARD_BUDGET)} ·{" "}
            {summary.total > DASHBOARD_BUDGET ? "Over budget" : "On track"}
          </p>
        </article>

        <article className="card">
          <h2>Spending Mix</h2>
          <div className="split">
            <div>
              <span className="label">Essential</span>
              <p className="split__value">{formatCurrency(summary.essentialTotal)}</p>
            </div>
            <div>
              <span className="label">Discretionary</span>
              <p className="split__value">{formatCurrency(summary.discretionaryTotal)}</p>
            </div>
          </div>
          <p className="caption">
            Essentials make up{" "}
            {summary.total === 0
              ? "0%"
              : `${Math.round((summary.essentialTotal / summary.total) * 100)}%`}{" "}
            of visible expenses.
          </p>
        </article>

        <article className="card">
          <h2>Daily Average</h2>
          <p className="figure">{formatCurrency(summary.averageDailySpend)}</p>
          <p className="caption">
            Spread across {new Set(visibleExpenses.map((expense) => expense.date)).size} tracked days.
          </p>
        </article>

        <article className="card">
          <h2>Top Category</h2>
          {summary.topCategory ? (
            <>
              <p className="figure">{formatCurrency(summary.topCategory[1])}</p>
              <p className="caption">{summary.topCategory[0]}</p>
            </>
          ) : (
            <p className="caption">No expenses in view.</p>
          )}
        </article>
      </section>

      <section className="panel">
        <header className="panel__header">
          <h2>Category Breakdown</h2>
          <p className="caption">Review where your expenses concentrate this period.</p>
        </header>
        <ul className="category-list">
          {Object.entries(summary.byCategory)
            .sort(([, a], [, b]) => b - a)
            .map(([category, amount]) => {
              const share = summary.total === 0 ? 0 : (amount / summary.total) * 100;
              return (
                <li key={category}>
                  <div className="category-list__label">
                    <span className="category-list__swatch" style={{ background: categoryPalette[category] }} />
                    <span>{category}</span>
                  </div>
                  <div className="category-list__bar">
                    <div style={{ width: `${share}%`, background: categoryPalette[category] }} />
                  </div>
                  <span className="category-list__amount">{formatCurrency(amount)}</span>
                </li>
              );
            })}
          {Object.keys(summary.byCategory).length === 0 && (
            <li className="category-list__empty">No expenses match the current filters.</li>
          )}
        </ul>
      </section>

      <section className="panel">
        <header className="panel__header">
          <h2>Spending Trend</h2>
          <p className="caption">Compare month-over-month totals to monitor shifts.</p>
        </header>
        <div className="trend">
          {summary.spendingTrend.map(({ monthKey, amount }) => {
            const isActiveMonth = selectedMonth === "all" ? false : monthKey === selectedMonth;
            const fill = Math.min((amount / DASHBOARD_BUDGET) * 100, 100);
            return (
              <div key={monthKey} className={`trend__column${isActiveMonth ? " trend__column--active" : ""}`}>
                <div className="trend__bar">
                  <div className="trend__barFill" style={{ height: `${fill}%` }} />
                  <span>{formatCurrency(amount)}</span>
                </div>
                <p>{formatMonthLabel(monthKey)}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel">
        <header className="panel__header">
          <h2>Recent Expenses</h2>
          <p className="caption">
            {visibleExpenses.length} transactions · Sorted by most recent first.
          </p>
        </header>
        <div className="table">
          <div className="table__head">
            <span>Date</span>
            <span>Merchant</span>
            <span>Category</span>
            <span>Amount</span>
            <span>Payment</span>
          </div>
          <div className="table__body">
            {visibleExpenses
              .slice()
              .sort((a, b) => (a.date > b.date ? -1 : 1))
              .map((expense) => (
                <div key={expense.id} className="table__row">
                  <span data-label="Date">{new Date(expense.date).toLocaleDateString()}</span>
                  <span data-label="Merchant">
                    {expense.merchant}
                    {expense.note ? <small>{expense.note}</small> : null}
                  </span>
                  <span data-label="Category">{expense.category}</span>
                  <span data-label="Amount" className="table__amount">
                    {formatCurrency(expense.amount)}
                  </span>
                  <span data-label="Payment">{expense.paymentMethod}</span>
                </div>
              ))}
            {visibleExpenses.length === 0 && (
              <div className="table__empty">No transactions for this view.</div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
