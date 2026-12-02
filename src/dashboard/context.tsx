import moment from "moment";
import {
  createContext,
  type FC,
  useContext,
  type PropsWithChildren,
  useState,
  useCallback,
} from "react";
import type {
  WeightDataType,
  WaterDataType,
  EnergyDataType,
  OilDataType,
  TreeDataType,
  IByWaste,
} from "../api/dashboard";

export interface DashboardReport {
  weightByMonth?: WeightDataType[];
  waterByMonth?: WaterDataType[];
  energyByMonth?: EnergyDataType[];
  oilBymonth?: OilDataType[];
  treeByMonth?: TreeDataType[];
  weightSummary?: number;
  waterSummary?: number;
  equivalentVolumeSummary?: number;
  cO2Summary?: number;
  cO2GrossSummary?: number;
  cO2ReferenceSummary?: number;
  cO2SummaryValue?: number;
  recoveredValueSummary?: number;
  energySummary?: number;
  oilSummary?: number;
  treeSummary?: number;
  dataResiduos?: IByWaste[];
}

interface IContext {
  mode: "admin" | "client" | "manager";
  pev: string;
  pevName: string;
  selectedPevs: string[];
  selectedPevNames: string[];
  waste: string;
  wasteName: string;
  startDate: string;
  endDate: string;
  canFetch: boolean;
  changeFilters: (args: Partial<IState>) => void;
  report: DashboardReport;
  setReport: (patch: Partial<DashboardReport>) => void;
  clearReport: () => void;
}

type IState = Omit<
  IContext,
  "changeFilters" | "mode" | "report" | "setReport" | "clearReport" | "canFetch"
>;

interface DashboardState {
  filters: IState;
  report: DashboardReport;
  revision: number;
}

const Context = createContext<IContext>({} as IContext);

export const ContextProvider = Context.Provider;

export const useDashboardContext = () => useContext(Context);

export const DashboardProvider: FC<
  PropsWithChildren<{ mode: "client" | "admin" | "manager" }>
> = ({ children, mode }) => {
  const [state, setState] = useState<DashboardState>(() => ({
    filters: {
      pev: "",
      pevName: "",
      selectedPevs: [],
      selectedPevNames: [],
      waste: "",
      wasteName: "",
      startDate: moment().subtract(6, "months").format("YYYY-MM-DD"),
      endDate: moment().format("YYYY-MM-DD"),
    },
    report: {},
    revision: 0,
  }));

  const { filters, report, revision } = state;

  // Proteção de consulta no frontend; não substitui autorização no backend.
  const canFetch =
    moment(filters.startDate, "YYYY-MM-DD", true).isValid() &&
    moment(filters.endDate, "YYYY-MM-DD", true).isValid() &&
    filters.startDate <= filters.endDate &&
    (mode === "admin" || filters.selectedPevs.length > 0);

  const changeFilters = useCallback((args: Partial<IState>) => {
    setState((prev) => {
      const nextFilters = { ...prev.filters, ...args };
      if (JSON.stringify(prev.filters) === JSON.stringify(nextFilters)) {
        return prev;
      }
      return {
        filters: nextFilters,
        report: {},
        revision: prev.revision + 1,
      };
    });
  }, []);

  const setReport = useCallback(
    (patch: Partial<DashboardReport>) => {
      setState((prev) => {
        if (prev.revision !== revision) return prev;
        return { ...prev, report: { ...prev.report, ...patch } };
      });
    },
    [revision],
  );

  const clearReport = useCallback(() => {
    setState((prev) => ({
      ...prev,
      report: {},
      revision: prev.revision + 1,
    }));
  }, []);

  return (
    <ContextProvider
      value={{
        mode,
        ...filters,
        canFetch,
        changeFilters,
        report,
        setReport,
        clearReport,
      }}
    >
      {children}
    </ContextProvider>
  );
};
