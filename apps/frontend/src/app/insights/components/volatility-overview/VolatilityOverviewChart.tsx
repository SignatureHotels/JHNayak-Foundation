import { useState } from 'react';
import { Box, useTheme } from '@mui/material';
import {
  ComponentColors,
  ChartConfig,
  ChartLabels,
} from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { SectionHeader } from '../../../../components/section-header';
import VolatilityChartHeader from './VolatilityChartHeader';

const useVolatilityOverviewChartStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(1.5),
      width: '100%',
    },
    cardContainer: {
      ...commonStyles.backgroundColor(ComponentColors.BG_BLACK),
      padding: theme.spacing(2),
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      height: `${ChartConfig.VOLATILITY_CHART.HEIGHT}px`,
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
    },
  };
};

const VolatilityOverviewChart = () => {
  const styles = useVolatilityOverviewChartStyles();
  const [show30Days, setShow30Days] = useState(true);
  const [show60Days, setShow60Days] = useState(true);
  const [show90Days, setShow90Days] = useState(false);

  return (
    <Box sx={styles.container}>
      <SectionHeader title={ChartLabels.VOLATILITY_OVERVIEW} innerHeader />
      <CardLayout variant="black" sx={styles.cardContainer}>
        <VolatilityChartHeader
          show30Days={show30Days}
          show60Days={show60Days}
          show90Days={show90Days}
          on30DaysChange={setShow30Days}
          on60DaysChange={setShow60Days}
          on90DaysChange={setShow90Days}
        />
      </CardLayout>
    </Box>
  );
};

export default VolatilityOverviewChart;
