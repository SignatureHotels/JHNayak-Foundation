import React from 'react';
import { Box, Checkbox, FormControlLabel, useTheme } from '@mui/material';
import { ComponentColors, ChartLabels, FontSizes, FontWeights } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { VOLATILITY_RSI_TITLE } from '../mock-data/volatility-chart';

const useVolatilityChartHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    chartHeader: {
      ...commonStyles.flexJustifyEnd,
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(2),
    },
    checkboxesContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      flexWrap: 'wrap',
    },
    rsiTitle: {
      color: ComponentColors.PRICE_RED,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
      ...commonStyles.mr(35),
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
  };
};

interface VolatilityChartHeaderProps {
  show30Days: boolean;
  show60Days: boolean;
  show90Days: boolean;
  on30DaysChange: (checked: boolean) => void;
  on60DaysChange: (checked: boolean) => void;
  on90DaysChange: (checked: boolean) => void;
}

const VolatilityChartHeader: React.FC<VolatilityChartHeaderProps> = ({
  show30Days,
  show60Days,
  show90Days,
  on30DaysChange,
  on60DaysChange,
  on90DaysChange,
}) => {
  const styles = useVolatilityChartHeaderStyles();

  const rsiTitle = `${ChartLabels.RSI_TITLE} ${VOLATILITY_RSI_TITLE.PERIOD}:${VOLATILITY_RSI_TITLE.FOREX}:${VOLATILITY_RSI_TITLE.HSI}`;

  return (
    <Box sx={styles.chartHeader}>
      <Box sx={styles.checkboxesContainer}>
        <Box component="span" sx={styles.rsiTitle}>
          {rsiTitle}
        </Box>
        <FormControlLabel
          control={
            <Checkbox
              checked={show30Days}
              onChange={(e) => on30DaysChange(e.target.checked)}
              sx={styles.checkbox}
            />
          }
          label={ChartLabels.VOLATILITY_30_DAYS}
          sx={styles.checkboxLabel}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={show60Days}
              onChange={(e) => on60DaysChange(e.target.checked)}
              sx={styles.checkbox}
            />
          }
          label={ChartLabels.VOLATILITY_60_DAYS}
          sx={styles.checkboxLabel}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={show90Days}
              onChange={(e) => on90DaysChange(e.target.checked)}
              sx={styles.checkbox}
            />
          }
          label={ChartLabels.VOLATILITY_90_DAYS}
          sx={styles.checkboxLabel}
        />
      </Box>
    </Box>
  );
};

export default VolatilityChartHeader;

