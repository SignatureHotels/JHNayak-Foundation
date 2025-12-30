import { Box, Typography } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { QuarterlyReport } from '../../utils/types';
import { MicroPortCard } from './';
import { useMicroPortStyles } from './MicroPort.styles';

interface MicroPortProps {
  selectedReport: QuarterlyReport | null;
  onReportSelect: (report: QuarterlyReport) => void;
  reports: QuarterlyReport[];
}

const MicroPort = ({ selectedReport, onReportSelect, reports }: MicroPortProps) => {
  const styles = useMicroPortStyles();

  const getQuarterColor = (quarter: string) => {
    switch (quarter) {
      case 'Q1':
        return COMPONENT_COLORS.Q1_COLOR;
      case 'Q2':
        return COMPONENT_COLORS.Q2_COLOR;
      case 'Q3':
        return COMPONENT_COLORS.Q3_COLOR;
      case 'Q4':
        return COMPONENT_COLORS.Q4_COLOR;
      default:
        return COMPONENT_COLORS.Q3_COLOR;
    }
  };

  const companyInfo = reports.length > 0 ? reports[0] : null;

  return (
    <Box sx={styles.container}>
      {/* Header Card */}
      <CardLayout variant="black" sx={styles.headerCard}>
        <Box sx={styles.headerContent}>
          <Box sx={styles.companyIcon}>
            <Box sx={styles.iconInner}>
              <Box sx={styles.iconSquare}>
                <Box sx={styles.iconDiamond} />
              </Box>
            </Box>
          </Box>
          <Box sx={styles.headerText}>
            <Typography sx={styles.companyName}>
              {companyInfo?.company_name || 'Microport'} ({companyInfo?.ticker})
            </Typography>
            <Typography sx={styles.companyPrice}>
              {companyInfo?.currency_code} {companyInfo?.stock_price || ''}
            </Typography>
          </Box>
        </Box>
      </CardLayout>

      {/* Quarterly Reports List */}
      <Box sx={styles.reportsList}>
        {reports.map((report) => {
          const isSelected = selectedReport?.id === report.id;
          return (
            <MicroPortCard
              key={report.id}
              report={report}
              isSelected={isSelected}
              onReportSelect={onReportSelect}
              quarterColor={getQuarterColor(report.quarter)}
            />
          );
        })}
      </Box>
    </Box>
  );
};

export default MicroPort;
