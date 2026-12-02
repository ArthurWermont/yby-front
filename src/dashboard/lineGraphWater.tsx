import { Paper, Typography } from "@mui/material";
import { type FC, memo, useEffect, useState } from "react";
import {
  Line,
  LineChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  getCollectionsByMonthWater,
  type WaterDataType,
} from "../api/dashboard/byMonthWater";
import Loading from "./components/loading";
import { useDashboardContext } from "./context";
import { readIndicator, formatIndicator, isMonthKey } from "./indicator-utils";
import type { LineGraphProps } from "./lineGraph";
import moment from "moment";

const formatMonth = (month: string) =>
  isMonthKey(month) ? `${month.slice(5)}/${month.slice(0, 4)}` : month;

const LineGraphWater: FC<LineGraphProps> = () => {
  const {
    startDate,
    endDate,
    selectedPevs,
    waste: wasteId,
    canFetch,
    report,
    setReport,
  } = useDashboardContext();
  const data = report.waterByMonth;
  const [error, setError] = useState(false);
  const loading = canFetch && data === undefined && !error;

  useEffect(() => {
    setError(false);
    if (!canFetch) return;
    let active = true;
    const params = {
      start: startDate,
      end: endDate,
      pevId: selectedPevs,
      wasteId,
    };
    const fetchData = async () => {
      try {
        const monthlyData = await getCollectionsByMonthWater(params);
        if (!active) return;
        const formattedData = monthlyData.map((item: WaterDataType) => {
          if (!isMonthKey(item.month))
            throw new Error("Mês inválido na série mensal.");
          return {
            ...item,
            totalLitros: readIndicator(item.totalLitros, "totalLitros mensal"),
          };
        });
        setReport({
          waterByMonth: formattedData,
        });
      } catch (error) {
        if (active) {
          setError(true);
          console.error("Erro ao consultar água:", error);
        }
      }
    };
    void fetchData();
    return () => {
      active = false;
    };
  }, [startDate, endDate, selectedPevs, wasteId, canFetch, setReport]);

  return (
    <Paper
      elevation={1}
      sx={{
        backgroundColor: "#FAF1E8",
        padding: 3,
        borderRadius: 3,
        minHeight: 300,
      }}
    >
      {!canFetch ? (
        <Typography color="text.secondary">
          Selecione filtros válidos para consultar os dados.
        </Typography>
      ) : error ? (
        <Typography color="error">
          Não foi possível consultar os dados de água.
        </Typography>
      ) : loading ? (
        <Loading message="Carregando dados do Dashboard..." />
      ) : !data?.length ? (
        <Typography color="text.secondary">
          Nenhum dado disponível no período.
        </Typography>
      ) : (
        <>
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 500, color: "#4B3838", mb: 2 }}
          >
            Economia de Água (L) por mês
          </Typography>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="month"
                tickFormatter={(value) =>
                  moment(value, "YYYY-MM").locale("en").format("MMM")
                }
              />
              <YAxis tickFormatter={(value) => `${value} L`} width={80} />
              <Tooltip
                labelFormatter={(label) => formatMonth(String(label))}
                formatter={(value: number | undefined) =>
                  `${formatIndicator(value)} L`
                }
              />
              <Line
                type="linear"
                name="Litros"
                dataKey="totalLitros"
                stroke="#0070C0"
                strokeWidth={2}
                dot={{ fill: "white", strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </>
      )}
    </Paper>
  );
};

export default memo(LineGraphWater);
