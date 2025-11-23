import { Box, Typography, useTheme } from '@mui/material';
import { quarterlyReportsData } from '../../mock-data/quarterly-reports';
import { COMPONENT_COLORS } from '../../utils/constants';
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
      ...commonStyles.flexColumnGap(2),
      width: '360px',
      flexShrink: 0,
      height: '100%',
      minHeight: 0,
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BG_GREY1),
    },
    headerCard: {
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BG_GREY2),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1),
      cursor: 'default',
    },
    headerContent: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    companyIcon: {
      width: theme.spacing(6),
      height: theme.spacing(6),
      borderRadius: '50%',
      backgroundColor: COMPONENT_COLORS.TEXT_WHITE,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      flexShrink: 0,
    },
    iconInner: {
      width: theme.spacing(4.5),
      height: theme.spacing(4.5),
      borderRadius: '50%',
      backgroundColor: COMPONENT_COLORS.BG_GREY1,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
    iconSquare: {
      width: theme.spacing(3),
      height: theme.spacing(3),
      backgroundColor: COMPONENT_COLORS.Q3_COLOR,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.borderRadius(0.5),
    },
    iconDiamond: {
      width: theme.spacing(1.5),
      height: theme.spacing(1.5),
      backgroundColor: COMPONENT_COLORS.PRICE_RED,
      transform: 'rotate(45deg)',
    },
    headerText: {
      ...commonStyles.flexColumnGap(0.5),
    },
    companyName: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.h5.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h5.fontWeight,
      lineHeight: 1.25,
    },
    companyPrice: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
      lineHeight: 1.5,
    },
    reportsList: {
      ...commonStyles.flexColumnGap(2),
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
