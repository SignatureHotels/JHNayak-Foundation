import { Box, useTheme } from '@mui/material';
import { COMPONENT_COLORS, COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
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
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
    },
    contentWrapper: {
      ...commonStyles.flexRowGap(2),
      flex: 1,
      minHeight: 0,
    },
    leftSection: {
      flex: 3,
      ...commonStyles.backgroundColor(themeColors.black),
      minHeight: 0,
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      ...commonStyles.flexColumnGap(0),
    },
    rightSection: {
      ...commonStyles.flexColumnGap(2),
      flex: 1,
      minHeight: 0,
      minWidth: theme.spacing(35),
      maxWidth: theme.spacing(43.75),
    },
  };
};

const CasualityAnalysis = () => {
  const styles = useCasualityAnalysisStyles();

  return (
    <CardLayout variant="black" sx={styles.mainContainer}>
      <SectionHeader title={COMPONENT_LABELS.CASUALITY_ANALYSIS} innerHeader />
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
