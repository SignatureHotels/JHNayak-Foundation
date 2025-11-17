import { Box, Typography, useTheme } from '@mui/material';
import { quarterlyReportsData } from '../../mock-data/quarterly-reports';
import { ComponentColors } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { QuarterlyReport } from '../../utils/types';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import MicroPortCard from './MicroPortCard';

interface MicroPortProps {
  selectedReport: QuarterlyReport | null;
  onReportSelect: (report: QuarterlyReport) => void;
}

const useMicroPortStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      width: '360px',
      flexShrink: 0,
      height: '100%',
      minHeight: 0,
      gap: theme.spacing(2),
      ...commonStyles.backgroundColor(ComponentColors.BG_GREY1),
    },
    headerCard: {
      ...commonStyles.backgroundColor(ComponentColors.BG_GREY2),
      ...commonStyles.padding(2),
      borderRadius: theme.spacing(1),
      cursor: 'default',
    },
    headerContent: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    companyIcon: {
      width: '48px',
      height: '48px',
      borderRadius: '50%',
      backgroundColor: ComponentColors.TEXT_WHITE,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    iconInner: {
      width: '36px',
      height: '36px',
      borderRadius: '50%',
      backgroundColor: ComponentColors.BG_GREY1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconSquare: {
      width: '24px',
      height: '24px',
      backgroundColor: ComponentColors.Q3_COLOR,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.spacing(0.5),
    },
    iconDiamond: {
      width: '12px',
      height: '12px',
      backgroundColor: ComponentColors.PRICE_RED,
      transform: 'rotate(45deg)',
    },
    headerText: {
      ...commonStyles.flexColumnGap(0.5),
    },
    companyName: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '18px',
      fontWeight: 600,
      lineHeight: 1.25,
    },
    companyPrice: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    reportsList: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(2),
      flex: 1,
      overflowY: 'auto',
      // Hide scrollbar
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
    },
  };
};

const MicroPort = ({ selectedReport, onReportSelect }: MicroPortProps) => {
  const styles = useMicroPortStyles();

  const getQuarterColor = (quarter: string) => {
    switch (quarter) {
      case 'Q1':
        return ComponentColors.Q1_COLOR;
      case 'Q2':
        return ComponentColors.Q2_COLOR;
      case 'Q3':
        return ComponentColors.Q3_COLOR;
      case 'Q4':
        return ComponentColors.Q4_COLOR;
      default:
        return ComponentColors.Q3_COLOR;
    }
  };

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
            <Typography sx={styles.companyName}>Microport</Typography>
            <Typography sx={styles.companyPrice}>HKD 160</Typography>
          </Box>
        </Box>
      </CardLayout>

      {/* Quarterly Reports List */}
      <Box sx={styles.reportsList}>
        {quarterlyReportsData.map((report) => {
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
