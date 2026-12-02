import { Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import { MetricCard } from "../components/MetricCard";
import { ReportFooter } from "../components/ReportFooter";
import { ReportHeader } from "../components/ReportHeader";
import { SectionTitle } from "../components/SectionTitle";
import { colors } from "../tokens";
import {
  formatCurrency,
  formatNumber,
  formatPeriod,
  getContextLabel,
  getReportTitle,
} from "../utils";

import type { DashboardReportPdfProps } from "../types";

type IndicatorsPageProps = DashboardReportPdfProps;

const styles = StyleSheet.create({
  page: {
    backgroundColor: colors.beige50,
    paddingTop: 30,
    paddingRight: 42,
    paddingBottom: 50,
    paddingLeft: 42,
    fontFamily: "Helvetica",
  },

  content: {
    flexGrow: 1,
  },

  featureGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  featureCard: {
    width: "48.7%",
    marginBottom: 10,
  },

  secondaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  secondaryCard: {
    width: "32%",
    marginBottom: 9,
  },

  noteBox: {
    backgroundColor: colors.beige100,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 11,
    marginTop: 2,
  },

  noteEyebrow: {
    fontSize: 8,
    color: colors.forest700,
    fontWeight: 700,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 6,
  },

  noteText: {
    fontSize: 9,
    color: colors.brown700,
    lineHeight: 1.45,
  },

  filterText: {
    fontSize: 8,
    color: colors.brown500,
    marginTop: 4,
    lineHeight: 1.35,
  },
});

export function IndicatorsPage({
  mode,
  startDate,
  endDate,
  selectedPevNames = [],
  wasteName,

  weightByMonth = [],
  weightSummary,
  waterSummary,
  energySummary,
  oilSummary,
  treeSummary,
  equivalentVolumeSummary,
  cO2Summary,
  cO2SummaryValue,
  recoveredValueSummary,
  dataResiduos = [],
}: IndicatorsPageProps) {
  const period = formatPeriod(startDate, endDate);

  const context = getContextLabel({
    mode,
    selectedPevNames,
  });

  const reportTitle = getReportTitle(mode);

  const monthsCount = weightByMonth.length;

  return (
    <Page size="A4" style={styles.page}>
      <View style={styles.content}>
        <ReportHeader title={reportTitle} period={period} context={context} />

        <SectionTitle
          eyebrow="Resultados em destaque"
          title="Os quatro indicadores de impacto"
          description="Indicadores ambientais consolidados com base nas coletas registradas no período selecionado."
        />

        <View style={styles.featureGrid}>
          <View style={styles.featureCard}>
            <MetricCard
              featured
              label="Peso coletado"
              value={formatNumber(weightSummary)}
              unit="kg"
              accent={colors.forest700}
              caption="Total de resíduos coletados no período."
            />
          </View>

          <View style={styles.featureCard}>
            <MetricCard
              featured
              label="Água economizada"
              value={formatNumber(waterSummary)}
              unit="litros"
              accent={colors.water}
              caption="Recurso hídrico preservado por meio da reciclagem."
            />
          </View>

          <View style={styles.featureCard}>
            <MetricCard
              featured
              label="CO2e evitado estimado"
              value={formatNumber(cO2Summary)}
              unit="kg CO2e"
              accent={colors.forest500}
              caption="Estimativa conforme os fatores e premissas da YBY."
            />
          </View>

          <View style={styles.featureCard}>
            <MetricCard
              featured
              label="Árvores poupadas"
              value={formatNumber(treeSummary)}
              unit="unidades equiv."
              accent={colors.gold}
              caption="Equivalência em árvores preservadas no período."
            />
          </View>
        </View>

        <SectionTitle
          eyebrow="Equivalências e valor"
          title="Indicadores complementares"
          description="Dados adicionais que ampliam a leitura ambiental, climática e socioeconômica dos resultados."
        />

        <View style={styles.secondaryGrid}>
          <View style={styles.secondaryCard}>
            <MetricCard
              label="Energia de produção equivalente"
              value={formatNumber(energySummary)}
              unit="kWh"
              caption="Energia de produção de referência dos materiais."
            />
          </View>

          <View style={styles.secondaryCard}>
            <MetricCard
              label="Petróleo — estimativa"
              value={formatNumber(oilSummary)}
              unit="litros"
              caption="Estimativa conforme os coeficientes da Soteg."
            />
          </View>

          <View style={styles.secondaryCard}>
            <MetricCard
              label="Valor climático de referência"
              value={formatCurrency(cO2SummaryValue)}
              caption="Valoração das emissões de referência pelo custo social do carbono."
            />
          </View>

          <View style={styles.secondaryCard}>
            <MetricCard
              label="Benefício socioambiental"
              value={formatCurrency(recoveredValueSummary)}
              caption="Estimativa de benefício social, não receita financeira."
            />
          </View>

          <View style={styles.secondaryCard}>
            <MetricCard
              label="Volume equivalente de resíduos"
              value={formatNumber(equivalentVolumeSummary, 4)}
              unit="m³"
              caption="Volume estimado dos resíduos soltos, não de aterro compactado."
            />
          </View>

          <View style={styles.secondaryCard}>
            <MetricCard
              label="Tipos de resíduos"
              value={`${dataResiduos.filter((item) => item.value > 0).length}`}
              unit="tipos"
              caption="Categorias identificadas no período."
            />
          </View>
        </View>

        <View style={styles.noteBox}>
          <Text style={styles.noteEyebrow}>Leitura do período</Text>

          <Text style={styles.noteText}>
            Resultados consolidados ao longo de {monthsCount || 0} mês(es) de
            coletas registradas na plataforma YBY.
          </Text>

          <Text style={styles.filterText}>
            Filtro aplicado: {context} · Tipo de resíduo:{" "}
            {wasteName || "Todos os resíduos"}.
          </Text>
        </View>
      </View>

      <ReportFooter pageLabel="Página 2 · Indicadores ambientais" />
    </Page>
  );
}
