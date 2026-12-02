import type { DashboardReport } from "./context";

const isValidNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

export const readIndicator = (value: unknown, field: string): number => {
  if (!isValidNumber(value)) {
    throw new Error(`Indicador ambiental inválido: ${field}`);
  }
  return value;
};

export const formatIndicator = (value?: number, decimals = 2): string => {
  if (!isValidNumber(value)) return "—";
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

export const isMonthKey = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);

const validMonths = (items: { month: string }[]) =>
  items.every((item) => isMonthKey(item.month)) &&
  new Set(items.map((item) => item.month)).size === items.length;

export const isDashboardReportReady = (report: DashboardReport): boolean => {
  const summaries = [
    report.weightSummary,
    report.waterSummary,
    report.energySummary,
    report.oilSummary,
    report.treeSummary,
    report.equivalentVolumeSummary,
    report.cO2Summary,
    report.cO2GrossSummary,
    report.cO2ReferenceSummary,
    report.cO2SummaryValue,
    report.recoveredValueSummary,
  ];

  // Zero é um resultado válido; undefined indica falta de dados.
  const validSummaries = summaries.every(isValidNumber);

  const validWeight =
    Array.isArray(report.weightByMonth) &&
    validMonths(report.weightByMonth) &&
    report.weightByMonth.every((item) => isValidNumber(item.totalWeight));

  const validWater =
    Array.isArray(report.waterByMonth) &&
    validMonths(report.waterByMonth) &&
    report.waterByMonth.every((item) => isValidNumber(item.totalLitros));

  const validEnergy =
    Array.isArray(report.energyByMonth) &&
    validMonths(report.energyByMonth) &&
    report.energyByMonth.every((item) => isValidNumber(item.kwh));

  const validOil =
    Array.isArray(report.oilBymonth) &&
    validMonths(report.oilBymonth) &&
    report.oilBymonth.every((item) => isValidNumber(item.litros));

  const validTree =
    Array.isArray(report.treeByMonth) &&
    validMonths(report.treeByMonth) &&
    report.treeByMonth.every((item) => isValidNumber(item.value));

  const validWaste =
    Array.isArray(report.dataResiduos) &&
    report.dataResiduos.every(
      (item) =>
        typeof item.name === "string" &&
        item.name.trim().length > 0 &&
        isValidNumber(item.value) &&
        item.value <= 100,
    );

  if (
    !(
      validSummaries &&
      validWeight &&
      validWater &&
      validEnergy &&
      validOil &&
      validTree &&
      validWaste
    )
  )
    return false;

  const weightMonths = new Set(report.weightByMonth?.map((item) => item.month));
  const aligned = [
    report.waterByMonth,
    report.energyByMonth,
    report.oilBymonth,
    report.treeByMonth,
  ].every(
    (items) => items?.every((item) => weightMonths.has(item.month)) === true,
  );

  return aligned;
};
