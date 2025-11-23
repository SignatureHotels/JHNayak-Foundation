import React from 'react';
import {
  Box,
  Typography,
  Checkbox,
  FormControlLabel,
  useTheme,
} from '@mui/material';
import {
  ChartLabels,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

const useChartHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    headerContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
      flexWrap: 'wrap',
    },
    titleContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    titleText: {
      color: themeColors.lightBlue,
      fontSize: theme.typography.h6.fontSize || '16px',
      fontWeight: theme.typography.h6.fontWeight || 600,
      lineHeight: 1.5,
    },
    checkboxesContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      flexWrap: 'wrap',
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

  const title = `${ChartLabels.RSI_TITLE} 14:62:56`;

  return (
    <Box sx={styles.headerContainer}>
      <Box sx={styles.titleContainer}>
        <Typography sx={styles.titleText}>{title}</Typography>
      </Box>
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
