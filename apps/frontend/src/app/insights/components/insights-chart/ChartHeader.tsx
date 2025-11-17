import React from 'react';
import { Box, Checkbox, FormControlLabel, useTheme } from '@mui/material';
import { SectionHeader } from '../../../../components/section-header';
import { ComponentColors, ChartLabels, FontSizes, FontWeights } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { RSI_TITLE } from '../mock-data/insightchart';

const useChartHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    headerContainer: {
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(2),
      flexWrap: 'wrap',
      gap: theme.spacing(2),
    },
    checkboxesContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      flexWrap: 'wrap',
    },
    checkbox: {
      color: ComponentColors.TEXT_WHITE,
      '&.Mui-checked': {
        color: ComponentColors.TEXT_WHITE,
      },
      '& .MuiSvgIcon-root': {
        color: ComponentColors.TEXT_WHITE,
        backgroundColor: ComponentColors.BG_GREY1,
        borderRadius: theme.spacing(0.5),
      },
      '&.Mui-checked .MuiSvgIcon-root': {
        backgroundColor: ComponentColors.TEXT_WHITE,
        color: ComponentColors.TEXT_BLACK,
      },
    },
    checkboxLabel: {
      '& .MuiFormControlLabel-label': {
        color: ComponentColors.TEXT_WHITE,
        fontSize: FontSizes.OVERLAY_LABEL,
        fontWeight: FontWeights.REGULAR,
      },
    },
    titleText: {
      fontSize: FontSizes.COMPANY_NAME,
      fontWeight: FontWeights.MEDIUM,
    },
  };
};

interface ChartHeaderProps {
  showForex: boolean;
  showHSI: boolean;
  showPeer: boolean;
  showMarketIndex: boolean;
  onForexChange: (checked: boolean) => void;
  onHSIChange: (checked: boolean) => void;
  onPeerChange: (checked: boolean) => void;
  onMarketIndexChange: (checked: boolean) => void;
}

const ChartHeader: React.FC<ChartHeaderProps> = ({
  showForex,
  showHSI,
  showPeer,
  showMarketIndex,
  onForexChange,
  onHSIChange,
  onPeerChange,
  onMarketIndexChange,
}) => {
  const styles = useChartHeaderStyles();

  const title = `${ChartLabels.RSI_TITLE} ${RSI_TITLE.PERIOD}:${RSI_TITLE.FOREX}:${RSI_TITLE.HSI}`;

  return (
    <Box sx={styles.headerContainer}>
      <SectionHeader title={title} innerHeader />
      <Box sx={styles.checkboxesContainer}>
        <FormControlLabel
          control={
            <Checkbox
              checked={showForex}
              onChange={(e) => onForexChange(e.target.checked)}
              sx={styles.checkbox}
            />
          }
          label={ChartLabels.FOREX}
          sx={styles.checkboxLabel}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={showHSI}
              onChange={(e) => onHSIChange(e.target.checked)}
              sx={styles.checkbox}
            />
          }
          label={ChartLabels.HSI}
          sx={styles.checkboxLabel}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={showPeer}
              onChange={(e) => onPeerChange(e.target.checked)}
              sx={styles.checkbox}
            />
          }
          label={ChartLabels.PEER}
          sx={styles.checkboxLabel}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={showMarketIndex}
              onChange={(e) => onMarketIndexChange(e.target.checked)}
              sx={styles.checkbox}
            />
          }
          label={ChartLabels.MARKET_INDEX}
          sx={styles.checkboxLabel}
        />
      </Box>
    </Box>
  );
};

export default ChartHeader;

