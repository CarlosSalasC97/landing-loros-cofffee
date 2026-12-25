import type { Cell, Row, Sheet } from "write-excel-file/node";
import { formatDate, formatMonth } from "@/lib/dates";
import { sumMoney } from "@/lib/ledger";
import type { LabeledTotal } from "@/types/accounting";
import type { JournalEntry, JournalLine, LedgerAccount, MonthlyReport } from "@/types/ledger";

const AMOUNT_FORMAT = "#,##0.00";
const NAME_WIDTH = 46;
const AMOUNT_WIDTH = 18;
const DATE_WIDTH = 14;

const bold = (value: string): Cell => ({ value, fontWeight: "bold" });
const amount = (value: number): Cell => ({ value, type: Number, format: AMOUNT_FORMAT });
const boldAmount = (value: number): Cell => ({ value, type: Number, format: AMOUNT_FORMAT, fontWeight: "bold" });
const optionalAmount = (value: number): Cell => (value === 0 ? null : amount(value));

function toSheet(sheet: string, month: string, rows: Row[], widths: number[]): Sheet<Buffer> {
  const heading: Row[] = [[bold(`Loro's Coffee · ${sheet}`)], [formatMonth(month)], []];
  return { sheet, data: [...heading, ...rows], columns: widths.map((width) => ({ width })) };
}

function debitCreditRows(lines: JournalLine[]): Row[] {
  return lines.map(({ label, debit, credit }) => [label, optionalAmount(debit), optionalAmount(credit)]);
}

function balanceRows(lines: JournalLine[]): Row[] {
  return [
    [bold("Cuenta"), bold("Debe"), bold("Haber")],
    ...debitCreditRows(lines),
    [
      bold("Sumas iguales"),
      boldAmount(sumMoney(lines.map(({ debit }) => debit))),
      boldAmount(sumMoney(lines.map(({ credit }) => credit))),
    ],
  ];
}

function journalRows(entries: JournalEntry[]): Row[] {
  return entries.flatMap(({ date, description, lines }, index) => [
    [bold(`${index + 1}. ${description}`), formatDate(date)],
    [bold("Cuenta"), bold("Debe"), bold("Haber")],
    ...debitCreditRows(lines),
    [],
  ]);
}

function ledgerRows(ledger: LedgerAccount[]): Row[] {
  return ledger
    .filter(({ opening, lines }) => opening !== 0 || lines.length > 0)
    .flatMap(({ account, opening, lines, debits, credits, balance }) => [
      [bold(account.label)],
      [bold("Fecha"), bold("Movimiento"), bold("Debe"), bold("Haber")],
      [null, "Saldo anterior", amount(opening), null],
      ...lines.map(({ date, description, debit, credit }) => [
        formatDate(date),
        description,
        optionalAmount(debit),
        optionalAmount(credit),
      ]),
      [null, bold("Movimientos del mes"), boldAmount(debits), boldAmount(credits)],
      [null, bold("Saldo"), boldAmount(balance), null],
      [],
    ]);
}

function sectionRows(title: string, totals: LabeledTotal[], totalLabel: string): Row[] {
  return [
    [bold(title)],
    ...totals.map(({ label, amount: value }) => [label, amount(value)]),
    [bold(totalLabel), boldAmount(sumMoney(totals.map(({ amount: value }) => value)))],
    [],
  ];
}

export function buildReportSheets(month: string, report: MonthlyReport): Sheet<Buffer>[] {
  const { activo, pasivo, patrimonio } = report.balanceSheet;
  const twoColumns = [NAME_WIDTH, AMOUNT_WIDTH];
  const threeColumns = [NAME_WIDTH, AMOUNT_WIDTH, AMOUNT_WIDTH];

  const results: Row[] = [
    ...sectionRows("Ingresos", report.income, "Total de ingresos"),
    ...sectionRows("Gastos", report.expenses, "Total de gastos"),
    [bold(report.profit < 0 ? "Pérdida del mes" : "Utilidad del mes"), boldAmount(report.profit)],
  ];
  const balanceSheet: Row[] = [
    ...sectionRows("Activos", activo, "Total de activos"),
    ...sectionRows("Pasivos", pasivo, "Total de pasivos"),
    ...sectionRows("Patrimonio", patrimonio, "Total de patrimonio"),
    [bold("Pasivos + patrimonio"), boldAmount(sumMoney([...pasivo, ...patrimonio].map(({ amount: value }) => value)))],
  ];
  const closing: Row[] = [
    ...journalRows(report.closingEntries),
    [bold("Balanza de comprobación post cierre")],
    ...balanceRows(report.postClosingBalance),
  ];

  return [
    toSheet("Resultados", month, results, twoColumns),
    toSheet("Mayor", month, ledgerRows(report.ledger), [DATE_WIDTH, NAME_WIDTH, AMOUNT_WIDTH, AMOUNT_WIDTH]),
    toSheet("Comprobación", month, balanceRows(report.trialBalance), threeColumns),
    toSheet("Cierre", month, closing, threeColumns),
    toSheet("Balance general", month, balanceSheet, twoColumns),
    toSheet("Diario", month, journalRows(report.journal), threeColumns),
  ];
}
