import React from 'react';
import {
  Box,
  Typography,
  Checkbox,
  FormControlLabel,
  useTheme,
} from '@mui/material';
import {
  ComponentColors,
  ChartLabels,
  FontSizes,
  FontWeights,
} from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';

const useChartHeaderStyles = () => {
  const theme = useTheme();

  return {
    headerContainer: {
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      width: '100%',
      flexWrap: 'wrap',
      gap: theme.spacing(2),
    },
    titleContainer: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    titleText: {
      color: themeColors.lightBlue,
      fontSize: FontSizes.COMPANY_NAME,
      fontWeight: FontWeights.MEDIUM,
      lineHeight: 1.5,
    },
    checkboxesContainer: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(2),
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
