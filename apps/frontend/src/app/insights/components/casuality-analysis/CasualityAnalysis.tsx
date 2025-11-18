import { Box, useTheme } from '@mui/material';
import { ComponentColors, ComponentLabels } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { SectionHeader } from '../../../../components/section-header';
import {
  upcomingEventsData,
  driverAnalysisData,
} from '../../mock-data/casuality-analysis';
import UpcomingEventsCard from './UpcomingEventsCard';
import DriverAnalysisCard from './DriverAnalysisCard';
import CasualityChart from './CasualityChart';

const useCasualityAnalysisStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    mainContainer: {
      ...commonStyles.flexColumnGap(2),
      width: '100%',
      height: '418px',
      ...commonStyles.backgroundColor(ComponentColors.BG_BLACK),
      padding: theme.spacing(2),
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    contentWrapper: {
      ...commonStyles.flexRowGap(2),
      flex: 1,
      minHeight: 0,
    },
    leftSection: {
      flex: 3,
      ...commonStyles.backgroundColor(ComponentColors.BG_BLACK),
      minHeight: 0,
      padding: theme.spacing(2),
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      display: 'flex',
      flexDirection: 'column',
    },
    rightSection: {
      ...commonStyles.flexColumnGap(2),
      flex: 1,
      minHeight: 0,
      maxWidth: '280px',
    },
  };
};

const CasualityAnalysis = () => {
  const styles = useCasualityAnalysisStyles();

  return (
    <CardLayout variant="black" sx={styles.mainContainer}>
      <SectionHeader title={ComponentLabels.CASUALITY_ANALYSIS} innerHeader />
      <Box sx={styles.contentWrapper}>
        {/* Left Section - Large wide box */}
        <CardLayout variant="black" sx={styles.leftSection}>
          <CasualityChart />
        </CardLayout>

        {/* Right Section - Two stacked boxes */}
        <Box sx={styles.rightSection}>
          <UpcomingEventsCard events={upcomingEventsData} />
          <DriverAnalysisCard items={driverAnalysisData} />
        </Box>
      </Box>
    </CardLayout>
  );
};

export default CasualityAnalysis;
