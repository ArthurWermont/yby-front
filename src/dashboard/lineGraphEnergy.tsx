import { Paper, Typography } from "@mui/material";
import { type FC, memo, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  getCollectionsByMonthEnergy,
  type EnergyDataType,
} from "../api/dashboard/byMonthEnergy";
import Loading from "./components/loading";
import { useDashboardContext } from "./context";
import { readIndicator, formatIndicator, isMonthKey } from "./indicator-utils";
import type { LineGraphProps } from "./lineGraph";
import moment from "moment";

const formatMonth = (month: string) =>
  isMonthKey(month) ? `${month.slice(5)}/${month.slice(0, 4)}` : month;

const LineGraphEnergy: FC<LineGraphProps> = () => {
  const {
    startDate,
    endDate,
    selectedPevs,
    waste: wasteId,
    canFetch,
    report,
    setReport,
  } = useDashboardContext();
  const data = report.energyByMonth;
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
        const monthlyData = await getCollectionsByMonthEnergy(params);
        if (!active) return;
        const formattedData = monthlyData.map((item: EnergyDataType) => {
          if (!isMonthKey(item.month))
            throw new Error("Mês inválido na série mensal.");
          return { ...item, kwh: readIndicator(item.kwh, "kwh mensal") };
        });
        setReport({
          energyByMonth: formattedData,
        });
      } catch (error) {
        if (active) {
          setError(true);
          console.error("Erro ao consultar energia:", error);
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
          Não foi possível consultar os dados de energia.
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
            Energia de produção equivalente (kWh) por mês
          </Typography>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="month"
                tickFormatter={(value) =>
                  moment(value, "YYYY-MM").locale("en").format("MMM")
                }
              />
              <YAxis tickFormatter={(value) => `${value}`} width={80} />
              <Tooltip
                labelFormatter={(label) => formatMonth(String(label))}
                formatter={(value: number | undefined) =>
                  `${formatIndicator(value)} kWh`
                }
              />
              <Bar
                name="Energia de produção equivalente"
                dataKey="kwh"
                fill="#F1592A"
                radius={[10, 10, 0, 0]}
                barSize={10}
              />
            </BarChart>
          </ResponsiveContainer>
        </>
      )}
    </Paper>
  );
};

export default memo(LineGraphEnergy);
