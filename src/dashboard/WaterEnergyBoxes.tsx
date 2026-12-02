import {
  Cloud,
  EnergySavingsLeaf,
  Savings,
  WaterDrop,
} from "@mui/icons-material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { Box, IconButton, Paper, Tooltip, Typography } from "@mui/material";
import { type FC, memo, useEffect } from "react";
import {
  getDashboardSummaryCO2,
  getDashboardSummaryEnergy,
  getDashboardSummaryWater,
} from "../api/dashboard";
import { useDashboardContext } from "./context";

import { formatIndicator, readIndicator } from "./indicator-utils";

const BoxesWaterEnergy: FC = () => {
  const {
    startDate,
    endDate,
    selectedPevs,
    waste: wasteId,
    canFetch,
    report,
    setReport,
  } = useDashboardContext();

  const summaryWater = report.waterSummary;
  const summaryEnergy = report.energySummary;
  const summaryCO2 = report.cO2Summary;
  const summaryCO2Value = report.cO2SummaryValue;

  const pevKey = selectedPevs.join("|");

  useEffect(() => {
    if (!canFetch) return;

    let active = true;

    const params = {
      start: startDate,
      end: endDate,
      pevId: selectedPevs,
      wasteId,
    };

    const fetchSummaryWater = async () => {
      try {
        const { data } = await getDashboardSummaryWater(params);

        if (!active) return;

        setReport({
          waterSummary: readIndicator(data.totalWater, "totalWater"),
        });
      } catch (error) {
        if (active) {
          console.error("Erro ao consultar água:", error);
        }
      }
    };

    const fetchSummaryEnergy = async () => {
      try {
        const { data } = await getDashboardSummaryEnergy(params);

        if (!active) return;

        if (data.unit !== "kWh") {
          throw new Error("Unidade de energia incompatível.");
        }

        setReport({
          energySummary: readIndicator(data.totalEnergy, "totalEnergy"),
        });
      } catch (error) {
        if (active) {
          console.error("Erro ao consultar energia:", error);
        }
      }
    };

    const fetchSummaryCO2 = async () => {
      try {
        const { data } = await getDashboardSummaryCO2(params);

        if (!active) return;

        setReport({
          cO2Summary: readIndicator(data.totalCO2, "totalCO2"),
          cO2GrossSummary: readIndicator(data.totalCO2Gross, "totalCO2Gross"),
          cO2ReferenceSummary: readIndicator(
            data.totalCO2Reference,
            "totalCO2Reference",
          ),
          cO2SummaryValue: readIndicator(data.monetaryValue, "monetaryValue"),
        });
      } catch (error) {
        if (active) {
          console.error("Erro ao consultar CO₂:", error);
        }
      }
    };

    void fetchSummaryWater();
    void fetchSummaryEnergy();
    void fetchSummaryCO2();

    return () => {
      active = false;
    };
  }, [pevKey, startDate, endDate, wasteId, canFetch, setReport]);

  const formatNumber = formatIndicator;

  return (
    <>
      <Paper
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          padding: "12px 16px",
          borderRadius: 3,
          backgroundColor: "#FAF1E8",
          width: 250,
        }}
        elevation={1}
      >
        <Box
          sx={{
            backgroundColor: "#F1592A",
            padding: 1.5,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 44,
            height: 44,
          }}
        >
          <EnergySavingsLeaf sx={{ color: "white", fontSize: 22 }} />
        </Box>
        <Box>
          <Typography variant="caption" color="gray"></Typography>

          <Typography fontWeight={600} fontSize={14}>
            Energia de produção equivalente
          </Typography>
          <Typography fontWeight={700} fontSize={16}>
            {formatNumber(summaryEnergy)} kWh
          </Typography>
        </Box>
      </Paper>

      {/* CARD 2 */}
      <Paper
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          padding: "12px 16px",
          borderRadius: 3,
          backgroundColor: "#FAF1E8",
          width: 250,
          marginLeft: 1,
        }}
        elevation={1}
      >
        <Box
          sx={{
            backgroundColor: "#005C87",
            padding: 1.5,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 44,
            height: 44,
          }}
        >
          <WaterDrop sx={{ color: "white", fontSize: 22 }} />
        </Box>
        <Box>
          <Typography variant="caption" color="gray"></Typography>

          <Typography fontWeight={600} fontSize={14}>
            Economia de Água
          </Typography>
          <Typography fontWeight={700} fontSize={16}>
            {formatNumber(summaryWater)} L
          </Typography>
        </Box>
      </Paper>

      {/* CARD 3 */}
      <Paper
        sx={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: 2,
          padding: "12px 16px",
          borderRadius: 3,
          backgroundColor: "#FAF1E8",
          width: 250,
          marginLeft: 1,
        }}
        elevation={1}
      >
        <Box
          sx={{
            position: "absolute",
            top: 6,
            right: 6,
          }}
        >
          <Tooltip title="Estimativa de emissões evitadas baseada nos fatores ambientais dos materiais coletados e nas premissas de recuperação e reciclagem adotadas pela Yby. Não representa uma medição direta das emissões.">
            <IconButton size="small" sx={{ color: "#8A8A8A" }}>
              <InfoOutlinedIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        </Box>

        <Box
          sx={{
            backgroundColor: "#2F5D50",
            padding: 1.5,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 44,
            height: 44,
          }}
        >
          <Cloud sx={{ color: "white", fontSize: 22 }} />
        </Box>

        <Box>
          <Typography fontWeight={600} fontSize={14}>
            CO₂e evitado estimado
          </Typography>

          <Typography fontWeight={700} fontSize={16}>
            {formatNumber(summaryCO2)} kg CO₂e
          </Typography>
        </Box>
      </Paper>

      <Paper
        sx={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: 2,
          padding: "14px 18px",
          borderRadius: 3,
          backgroundColor: "#FAF1E8",
          width: 250,
          marginLeft: 1,
        }}
        elevation={1}
      >
        <Box
          sx={{
            position: "absolute",
            top: 6,
            right: 6,
          }}
        >
          <Tooltip title="Valoração monetária das emissões de referência, calculada com base no custo social do carbono adotado na metodologia. Não representa receita financeira nem crédito de carbono comercializável.">
            <IconButton size="small" sx={{ color: "#8A8A8A" }}>
              <InfoOutlinedIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        </Box>

        <Box
          sx={{
            backgroundColor: "#2C5F77",
            padding: 1.5,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 44,
            height: 44,
            flexShrink: 0,
          }}
        >
          <Savings sx={{ color: "white", fontSize: 22 }} />
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <Typography variant="caption" color="text.secondary">
            Pelas emissões de referência
          </Typography>

          <Typography fontWeight={600} fontSize={13}>
            Valor climático de referência
          </Typography>

          <Typography fontWeight={600} fontSize={14}>
            R$ {formatNumber(summaryCO2Value)}
          </Typography>
        </Box>
      </Paper>
    </>
  );
};

export default memo(BoxesWaterEnergy);
