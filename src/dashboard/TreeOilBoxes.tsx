import { Delete, Forest, MonetizationOn, OilBarrel } from "@mui/icons-material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { Box, IconButton, Paper, Tooltip, Typography } from "@mui/material";
import { type FC, memo, useEffect } from "react";
import {
  getCollectionsByMonthOil,
  getCollectionsByMonthTree,
  getDashboardSummaryLandFillSpace,
  getDashboardSummaryOil,
  getDashboardSummaryRecoveredValue,
  getDashboardSummaryTree,
  type OilDataType,
  type TreeDataType,
} from "../api/dashboard";
import { useDashboardContext } from "./context";
import { readIndicator, formatIndicator, isMonthKey } from "./indicator-utils";

const BoxesTreeOil: FC = () => {
  const {
    startDate,
    endDate,
    selectedPevs,
    waste: wasteId,
    canFetch,
    report,
    setReport,
  } = useDashboardContext();
  const summaryTree = report.treeSummary;
  const summaryOil = report.oilSummary;
  const summaryRecoveredValue = report.recoveredValueSummary;
  const summaryEquivalentVolume = report.equivalentVolumeSummary;

  useEffect(() => {
    if (!canFetch) return;
    let active = true;
    const params = {
      start: startDate,
      end: endDate,
      pevId: selectedPevs,
      wasteId,
    };

    const fetchSummaryTree = async () => {
      try {
        const [response, monthlyData] = await Promise.all([
          getDashboardSummaryTree(params),
          getCollectionsByMonthTree(params),
        ]);
        if (!active) return;
        const treeByMonth = monthlyData.map((item: TreeDataType) => {
          if (!isMonthKey(item.month))
            throw new Error("Mês inválido na série de árvores.");
          return {
            ...item,
            value: readIndicator(item.value, "árvores mensais"),
          };
        });
        setReport({
          treeSummary: readIndicator(response.data.totalTrees, "totalTrees"),
          treeByMonth,
        });
      } catch (error) {
        if (active) console.error("Erro ao consultar árvores:", error);
      }
    };

    const fetchSummaryOil = async () => {
      try {
        const [response, monthlyData] = await Promise.all([
          getDashboardSummaryOil(params),
          getCollectionsByMonthOil(params),
        ]);
        if (!active) return;
        const oilBymonth = monthlyData.map((item: OilDataType) => {
          if (!isMonthKey(item.month))
            throw new Error("Mês inválido na série de petróleo.");
          return {
            ...item,
            litros: readIndicator(item.litros, "petróleo mensal"),
          };
        });
        setReport({
          oilSummary: readIndicator(response.data.totalOil, "totalOil"),
          oilBymonth,
        });
      } catch (error) {
        if (active) console.error("Erro ao consultar petróleo:", error);
      }
    };

    const fetchSummaryRecoveredValue = async () => {
      try {
        const { data } = await getDashboardSummaryRecoveredValue(params);
        if (!active) return;
        setReport({
          recoveredValueSummary: readIndicator(
            data.totalRecoveredValue,
            "totalRecoveredValue",
          ),
        });
      } catch (error) {
        if (active)
          console.error("Erro ao consultar benefício socioambiental:", error);
      }
    };

    const fetchSummaryEquivalentVolume = async () => {
      try {
        const { data } = await getDashboardSummaryLandFillSpace(params);
        if (!active) return;
        setReport({
          equivalentVolumeSummary: readIndicator(
            data.totalEquivalentVolume,
            "totalEquivalentVolume",
          ),
        });
      } catch (error) {
        if (active) console.error("Erro ao consultar volume:", error);
      }
    };

    void fetchSummaryTree();
    void fetchSummaryOil();
    void fetchSummaryRecoveredValue();
    void fetchSummaryEquivalentVolume();
    return () => {
      active = false;
    };
  }, [startDate, endDate, selectedPevs, wasteId, canFetch, setReport]);

  const formatNumber = formatIndicator;

  return (
    <Box display="flex" flexDirection="column" gap={2}>
      {[
        {
          icon: <MonetizationOn sx={{ color: "white" }} />,
          bg: "#2E7D32",
          label: "BENEFÍCIO SOCIOAMBIENTAL",
          value: "R$ " + formatNumber(summaryRecoveredValue),
          tooltip:
            "Estimativa do benefício socioambiental associado à reciclagem, calculada por tonelada de material conforme os fatores adotados. Não representa receita financeira.",
        },
        {
          icon: <OilBarrel sx={{ color: "white" }} />,
          bg: "#005C87",
          label: "PETRÓLEO — ESTIMATIVA",
          value: formatNumber(summaryOil) + " L",
          tooltip:
            "Estimativa baseada nos coeficientes de referência fornecidos pela Soteg. Não representa uma medição direta do petróleo economizado.",
        },
        {
          icon: <Forest sx={{ color: "white" }} />,
          bg: "#1FA64C",
          label: "ÁRVORES POUPADAS",
          value: formatNumber(summaryTree) + " Árvores",
          tooltip:
            "Equivalência estimada em árvores poupadas com base na quantidade de papel recuperado.",
        },
        {
          icon: <Delete sx={{ color: "white" }} />,
          bg: "#4B3838",
          label: "VOLUME EQUIVALENTE DE RESÍDUOS",
          value: formatNumber(summaryEquivalentVolume, 4) + " m³",
          tooltip:
            "Estimativa do volume ocupado pelos resíduos soltos, calculada a partir do peso e da densidade aparente. Não representa espaço efetivamente poupado em aterro compactado.",
        },
      ].map((item, i) => (
        <Paper
          key={i}
          sx={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: 2,
            padding: 2,
            borderRadius: 3,
            backgroundColor: "#FAF1E8",
          }}
          elevation={1}
        >
          {item.tooltip && (
            <Box sx={{ position: "absolute", top: 6, right: 6 }}>
              <Tooltip title={item.tooltip}>
                <IconButton size="small" sx={{ color: "#8A8A8A" }}>
                  <InfoOutlinedIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
            </Box>
          )}
          <Box
            sx={{
              backgroundColor: item.bg,
              padding: 1.5,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {item.icon}
          </Box>
          <Box>
            <Typography variant="caption" color="gray">
              {item.label}
            </Typography>
            <Typography fontWeight={600}>{item.value}</Typography>
          </Box>
        </Paper>
      ))}
    </Box>
  );
};

export default memo(BoxesTreeOil);
