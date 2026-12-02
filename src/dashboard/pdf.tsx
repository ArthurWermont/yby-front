import { Document } from "@react-pdf/renderer";

import type { DashboardReportPdfProps } from "./pdf-report/types";
import { registerReportFonts } from "./pdf-report/fonts";
import { BreakdownPage } from "./pdf-report/pages/BreakdownPage";
import { CoverPage } from "./pdf-report/pages/CoverPage";
import { IndicatorsPage } from "./pdf-report/pages/IndicatorsPage";
import { ShareableImpactPage } from "./pdf-report/pages/ShareableImpactPage";

const DashboardPDF = (props: DashboardReportPdfProps) => {
  registerReportFonts();

  const reportProps = {
    ...props,
    weightByMonth: props.weightByMonth ?? [],
    waterByMonth: props.waterByMonth ?? [],
    energyByMonth: props.energyByMonth ?? [],
    oilBymonth: props.oilBymonth ?? [],
    treeByMonth: props.treeByMonth ?? [],
    dataResiduos: props.dataResiduos ?? [],
  };

  return (
    <Document>
      <CoverPage {...reportProps} />
      <IndicatorsPage {...reportProps} />
      <BreakdownPage {...reportProps} />
      <ShareableImpactPage {...reportProps} />
    </Document>
  );
};

export default DashboardPDF;
