import { Box, Button, Divider, Typography } from "@mui/material";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { styled as styledComponents } from "styled-components";
import ByWaste from "./byWaste";
import { useDashboardContext } from "./context";
import Filters from "./filters";
import LineGraph from "./lineGraph";
import LineGraphEnergy from "./lineGraphEnergy";
import LineGraphWater from "./lineGraphWater";
import DashboardPDF from "./pdf";
import TreeOilBoxes from "./TreeOilBoxes";
import BoxesWaterEnergy from "./WaterEnergyBoxes";
import { ExportStoriesButton } from "./instagram-report/ExportStoriesButton";
import { isDashboardReportReady } from "./indicator-utils";

const StyledContainer = styledComponents.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  height: 100%;
  width: 100%;
`;

const StyledCenterContainer = styledComponents.div`
  padding: 50px 40px 0;
`;

export default function DashAdmin() {
  const {
    report,
    mode,
    startDate,
    endDate,
    selectedPevs,
    selectedPevNames,
    waste,
    wasteName,
    canFetch,
  } = useDashboardContext();

  const isReportReady = canFetch && isDashboardReportReady(report);

  return (
    <StyledContainer>
      <StyledCenterContainer>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography
            style={{
              fontSize: "32px",
              fontWeight: "600",
              color: "#4B3838",
            }}
          >
            Dashboard
          </Typography>

          <Box display="flex" gap={1.5} alignItems="center">
            {isReportReady ? (
              <>
                <ExportStoriesButton
                  mode={mode}
                  startDate={startDate}
                  endDate={endDate}
                  selectedPevs={selectedPevs}
                  selectedPevNames={selectedPevNames}
                  waste={waste}
                  wasteName={wasteName}
                  {...report}
                />

                <PDFDownloadLink
                  document={
                    <DashboardPDF
                      mode={mode}
                      startDate={startDate}
                      endDate={endDate}
                      selectedPevs={selectedPevs}
                      selectedPevNames={selectedPevNames}
                      waste={waste}
                      wasteName={wasteName}
                      {...report}
                    />
                  }
                  fileName="dashboard-report.pdf"
                  style={{ textDecoration: "none" }}
                >
                  {({ loading: pdfLoading }) => (
                    <Button
                      variant="contained"
                      sx={{
                        backgroundColor: "#2E7D32",
                        textTransform: "none",
                        fontWeight: 600,
                        height: 44,
                        px: 2.4,
                        borderRadius: "8px",
                        boxShadow: "0px 3px 8px rgba(46, 125, 50, 0.25)",
                        "&:hover": {
                          backgroundColor: "#1B5E20",
                        },
                      }}
                      disabled={pdfLoading}
                    >
                      {pdfLoading ? "Gerando PDF..." : "Baixar relatório PDF"}
                    </Button>
                  )}
                </PDFDownloadLink>
              </>
            ) : (
              <Button
                variant="contained"
                disabled
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  height: 44,
                  borderRadius: "8px",
                }}
              >
                {canFetch
                  ? "Aguardando indicadores válidos..."
                  : "Selecione filtros válidos"}
              </Button>
            )}
          </Box>
        </div>
        <Divider style={{ marginTop: 8, marginBottom: 24 }} />

        <Filters />

        {/* Os componentes precisam permanecer montados para consultar a API. */}
        <Box
          sx={{
            display: "flex",
            gap: 1.8,
            justifyContent: "flex-start",
            flexWrap: "wrap",
            marginTop: 2,
          }}
        >
          <BoxesWaterEnergy />
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 3,
            marginTop: 4,
            marginBottom: 4,
          }}
        >
          <LineGraph />
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 2,
            }}
          >
            <ByWaste />
            <TreeOilBoxes />
          </Box>
          <LineGraphWater />
          <LineGraphEnergy />
        </Box>
      </StyledCenterContainer>
    </StyledContainer>
  );
}
