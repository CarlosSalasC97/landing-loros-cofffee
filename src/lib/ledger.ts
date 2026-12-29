import type { SelectOption } from "@/components/ui/SelectField";
import { EQUIPMENT_CATEGORY, SUPPLIES_CATEGORY, SUPPLY_COST_LABEL } from "@/data/accounting";
import {
  BANK,
  buildAccounts,
  CASH,
  findOperationType,
  FIXED_ASSETS,
  getExpenseAccount,
  PAYABLES,
  PROFIT_AND_LOSS_LABEL,
  RETAINED_EARNINGS,
  SALES_INCOME,
  SUPPLY_INVENTORY,
} from "@/data/ledger";
import { liabilityTypes } from "@/data/liabilities";
import { getMonthEnd } from "@/lib/dates";
import type { AccountingEntry, LabeledTotal, PaymentMethod } from "@/types/accounting";
import type {
  Account,
  AccountNature,
  BalanceOperation,
  JournalEntry,
  JournalLine,
  LedgerAccount,
  Liability,
  MonthlyReport,
  MonthlySupplyCost,
  Posting,
} from "@/types/ledger";

const accountByMethod: Record<PaymentMethod, string> = {
  efectivo: CASH,
  sinpe: BANK,
  tarjeta: BANK,
  credito: PAYABLES,
};
const assetAccountByCategory = new Map([
  [SUPPLIES_CATEGORY, SUPPLY_INVENTORY],
  [EQUIPMENT_CATEGORY, FIXED_ASSETS],
]);

export interface LedgerSources {
  entries: AccountingEntry[];
  supplyCosts: MonthlySupplyCost[];
  operations: BalanceOperation[];
  liabilities?: Liability[];
}

export function sumMoney(amounts: number[]): number {
  return amounts.reduce((total, amount) => total + Math.round(amount * 100), 0) / 100;
}

function getLabel(accounts: Account[], code: string): string {
  return accounts.find((account) => account.code === code)?.label ?? code;
}

function isDebitNature(nature: AccountNature): boolean {
  return nature === "activo" || nature === "gasto";
}

function isTemporary({ nature }: Account): boolean {
  return nature === "ingreso" || nature === "gasto";
}

function describe(...parts: Array<string | null>): string {
  return parts.filter(Boolean).join(" · ");
}

function toEntryPosting(entry: AccountingEntry): Posting {
  const moneyAccount = accountByMethod[entry.paymentMethod];
  const description = describe(entry.categoryLabel, entry.supplier, entry.note);
  const base = { date: entry.date, amount: entry.amount, description };
  if (entry.type === "ingreso") return { ...base, debit: moneyAccount, credit: SALES_INCOME };
  const debit = assetAccountByCategory.get(entry.category) ?? getExpenseAccount(entry.category);
  return { ...base, debit, credit: moneyAccount };
}

function getLiabilityDebit({ origin, destination, category }: Liability): string {
  if (origin === "dinero") return destination!;
  return origin === "gasto" ? getExpenseAccount(category!) : RETAINED_EARNINGS;
}

function toLiabilityPostings(liability: Liability): Posting[] {
  const type = liabilityTypes.find(({ value }) => value === liability.type)!;
  const { date, amount, creditor, note } = liability;
  const registration = {
    date,
    amount,
    debit: getLiabilityDebit(liability),
    credit: type.account,
    description: describe(type.label, creditor, note),
  };
  const payments = liability.payments
    .filter(({ isVoided }) => !isVoided)
    .map((payment) => ({
      date: payment.date,
      amount: payment.amount,
      debit: type.account,
      credit: payment.method,
      description: describe(`Abono a ${type.label.toLowerCase()}`, creditor),
    }));
  return [registration, ...payments];
}

export function buildPostings({ entries, supplyCosts, operations, liabilities = [] }: LedgerSources): Posting[] {
  const operationPostings = operations
    .filter(({ isVoided }) => !isVoided)
    .flatMap(({ date, operation, amount, note }) => {
      const type = findOperationType(operation);
      return type ? [{ date, amount, debit: type.debit, credit: type.credit, description: describe(type.label, note) }] : [];
    });
  const costPostings = supplyCosts.map(({ month, amount }) => ({
    date: getMonthEnd(month),
    amount,
    debit: getExpenseAccount(SUPPLIES_CATEGORY),
    credit: SUPPLY_INVENTORY,
    description: SUPPLY_COST_LABEL,
  }));
  return [
    ...operationPostings,
    ...entries.filter(({ isVoided }) => !isVoided).map(toEntryPosting),
    ...costPostings,
    ...liabilities.filter(({ isVoided }) => !isVoided).flatMap(toLiabilityPostings),
  ].sort((first, second) => first.date.localeCompare(second.date));
}

function getNetBalance(account: Account, postings: Posting[]): number {
  const net = sumMoney(
    postings.flatMap(({ debit, credit, amount }) => [
      debit === account.code ? amount : 0,
      credit === account.code ? -amount : 0,
    ]),
  );
  return isDebitNature(account.nature) || net === 0 ? net : -net;
}

function sumByNature(accounts: Account[], postings: Posting[], nature: AccountNature): number {
  return sumMoney(accounts.filter((account) => account.nature === nature).map((account) => getNetBalance(account, postings)));
}

function getProfit(accounts: Account[], postings: Posting[]): number {
  return sumMoney([sumByNature(accounts, postings, "ingreso"), -sumByNature(accounts, postings, "gasto")]);
}

function getOpeningBalance(accounts: Account[], account: Account, previous: Posting[]): number {
  if (isTemporary(account)) return 0;
  const balance = getNetBalance(account, previous);
  // Los cierres no se guardan como asientos: a lo anotado en utilidades se suma el resultado de los meses anteriores.
  return account.code === RETAINED_EARNINGS ? sumMoney([balance, getProfit(accounts, previous)]) : balance;
}

function toLedgerAccount(accounts: Account[], account: Account, previous: Posting[], current: Posting[]): LedgerAccount {
  const opening = getOpeningBalance(accounts, account, previous);
  const lines = current
    .filter(({ debit, credit }) => debit === account.code || credit === account.code)
    .map(({ date, description, debit, amount }) => ({
      date,
      description,
      debit: debit === account.code ? amount : 0,
      credit: debit === account.code ? 0 : amount,
    }));
  return {
    account,
    opening,
    lines,
    debits: sumMoney(lines.map(({ debit }) => debit)),
    credits: sumMoney(lines.map(({ credit }) => credit)),
    balance: sumMoney([opening, getNetBalance(account, current)]),
  };
}

function toBalanceLine({ label, nature }: Account, balance: number): JournalLine {
  const isDebit = isDebitNature(nature) === balance >= 0;
  const amount = Math.abs(balance);
  return { label, debit: isDebit ? amount : 0, credit: isDebit ? 0 : amount };
}

function toJournalEntry(accounts: Account[], { date, description, debit, credit, amount }: Posting): JournalEntry {
  return {
    date,
    description,
    lines: [
      { label: getLabel(accounts, debit), debit: amount, credit: 0 },
      { label: getLabel(accounts, credit), debit: 0, credit: amount },
    ],
  };
}

function buildClosingEntries(
  date: string,
  income: LabeledTotal[],
  expenses: LabeledTotal[],
  profit: number,
  retainedLabel: string,
): JournalEntry[] {
  const incomeTotal = sumMoney(income.map(({ amount }) => amount));
  const expensesTotal = sumMoney(expenses.map(({ amount }) => amount));
  const result = Math.abs(profit);
  const profitAndLoss: JournalLine = { label: PROFIT_AND_LOSS_LABEL, debit: 0, credit: 0 };
  const retained: JournalLine = { label: retainedLabel, debit: 0, credit: 0 };
  const isProfit = profit >= 0;

  return [
    {
      date,
      description: "Cierre de ingresos",
      lines: [
        ...income.map(({ label, amount }) => ({ label, debit: amount, credit: 0 })),
        { ...profitAndLoss, credit: incomeTotal },
      ],
    },
    {
      date,
      description: "Cierre de gastos",
      lines: [
        { ...profitAndLoss, debit: expensesTotal },
        ...expenses.map(({ label, amount }) => ({ label, debit: 0, credit: amount })),
      ],
    },
    {
      date,
      description: isProfit ? "Traslado de la ganancia del mes" : "Traslado de la pérdida del mes",
      lines: isProfit
        ? [{ ...profitAndLoss, debit: result }, { ...retained, credit: result }]
        : [{ ...retained, debit: result }, { ...profitAndLoss, credit: result }],
    },
  ].filter(({ lines }) => lines.some(({ debit, credit }) => debit > 0 || credit > 0));
}

function findMonthsWithoutCost(entries: AccountingEntry[], supplyCosts: MonthlySupplyCost[]): string[] {
  const monthsWithCost = new Set(supplyCosts.map(({ month }) => month));
  const monthsWithSales = entries
    .filter(({ type, isVoided }) => type === "ingreso" && !isVoided)
    .map(({ date }) => date.slice(0, 7));
  return [...new Set(monthsWithSales)].filter((month) => !monthsWithCost.has(month)).sort();
}

export function getFixedAssetsValue(sources: LedgerSources, date: string): number {
  const account = buildAccounts([]).find(({ code }) => code === FIXED_ASSETS)!;
  const postings = buildPostings(sources);
  // Una baja con fecha pasada no puede superar lo que había entonces ni lo que queda hoy.
  return Math.min(getNetBalance(account, postings.filter((posting) => posting.date <= date)), getNetBalance(account, postings));
}

/** Las fuentes deben traer todo lo registrado hasta el fin del mes, para poder calcular los saldos iniciales. */
export function buildMonthlyReport(month: string, sources: LedgerSources, categories: SelectOption[]): MonthlyReport {
  const accounts = buildAccounts(categories);
  const monthEnd = getMonthEnd(month);
  const postings = buildPostings(sources).filter(({ date }) => date <= monthEnd);
  const previous = postings.filter(({ date }) => date < `${month}-01`);
  const current = postings.filter(({ date }) => date >= `${month}-01`);

  const ledger = accounts.map((account) => toLedgerAccount(accounts, account, previous, current));
  const permanent = ledger.filter(({ account }) => !isTemporary(account));
  const getTotals = (nature: AccountNature): LabeledTotal[] =>
    ledger
      .filter(({ account, balance }) => account.nature === nature && balance !== 0)
      .map(({ account, balance }) => ({ label: account.label, amount: balance }));

  const income = getTotals("ingreso");
  const expenses = getTotals("gasto");
  const profit = getProfit(accounts, current);
  const closed = permanent.map(({ account, balance }) => ({
    account,
    balance: account.code === RETAINED_EARNINGS ? sumMoney([balance, profit]) : balance,
  }));
  const getSection = (nature: AccountNature): LabeledTotal[] =>
    closed
      .filter(({ account }) => account.nature === nature)
      .map(({ account, balance }) => ({ label: account.label, amount: balance }));

  return {
    journal: current.map((posting) => toJournalEntry(accounts, posting)),
    ledger,
    trialBalance: ledger
      .filter(({ account, balance }) => !isTemporary(account) || balance !== 0)
      .map(({ account, balance }) => toBalanceLine(account, balance)),
    income,
    expenses,
    incomeTotal: sumMoney(income.map(({ amount }) => amount)),
    expensesTotal: sumMoney(expenses.map(({ amount }) => amount)),
    profit,
    closingEntries: buildClosingEntries(monthEnd, income, expenses, profit, getLabel(accounts, RETAINED_EARNINGS)),
    postClosingBalance: closed.map(({ account, balance }) => toBalanceLine(account, balance)),
    balanceSheet: { activo: getSection("activo"), pasivo: getSection("pasivo"), patrimonio: getSection("patrimonio") },
    monthsWithoutSupplyCost: findMonthsWithoutCost(
      sources.entries.filter(({ date }) => date <= monthEnd),
      sources.supplyCosts,
    ),
  };
}
