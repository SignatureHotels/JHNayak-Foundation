import { useState } from 'react';
import { Box, useTheme } from '@mui/material';
import {
  ComponentColors,
  ChartConfig,
} from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import ChartHeader from './ChartHeader';

const useInsightsChartStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardContainer: {
      ...commonStyles.backgroundColor(ComponentColors.BG_BLACK),
      padding: theme.spacing(2),
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      height: `${ChartConfig.RSI_CHART.HEIGHT}px`,
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
    },
  };
};

const InsightsChart = () => {
  const styles = useInsightsChartStyles();
  const [showForex, setShowForex] = useState(true);
  const [showHSI, setShowHSI] = useState(true);
  const [showPeer, setShowPeer] = useState(false);
  const [showMarketIndex, setShowMarketIndex] = useState(false);

  return (
    <CardLayout variant="black" sx={styles.cardContainer}>
      <ChartHeader
        showForex={showForex}
        showHSI={showHSI}
        showPeer={showPeer}
        showMarketIndex={showMarketIndex}
        onForexChange={setShowForex}
        onHSIChange={setShowHSI}
        onPeerChange={setShowPeer}
        onMarketIndexChange={setShowMarketIndex}
      />
    </CardLayout>
  );
};

export default InsightsChart;
