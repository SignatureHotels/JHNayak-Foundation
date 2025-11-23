import React from 'react';
import { Box, Checkbox, FormControlLabel, useTheme } from '@mui/material';
import { ChartLabels, VOLATILITY_RSI_TITLE } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

const useVolatilityChartHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    chartHeader: {
      ...commonStyles.flexRowGap(0),
      justifyContent: 'flex-end',
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(2),
    },
    checkboxesContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      flexWrap: 'wrap',
    },
    rsiTitle: {
      color: themeColors.red,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      ...commonStyles.mr(35),
    },
    checkbox: {
      color: themeColors.white,
      '&.Mui-checked': {
        color: themeColors.white,
      },
      '& .MuiSvgIcon-root': {
        color: themeColors.white,
        backgroundColor: themeColors.grey1,
        ...commonStyles.borderRadius(0.5),
      },
      '&.Mui-checked .MuiSvgIcon-root': {
        backgroundColor: themeColors.white,
        color: themeColors.black,
      },
    },
    checkboxLabel: {
      '& .MuiFormControlLabel-label': {
        color: themeColors.white,
        fontSize: theme.typography.body2.fontSize || '14px',
        fontWeight: theme.typography.body2.fontWeight || 400,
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
