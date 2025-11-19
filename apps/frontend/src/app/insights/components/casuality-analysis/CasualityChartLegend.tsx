import React from 'react';
import { Box, Checkbox, FormControlLabel, Typography, useTheme } from '@mui/material';
import {
  ComponentColors,
  ChartConfig,
  FontSizes,
  FontWeights,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

const useCasualityChartLegendStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    legendContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.mt(1),
      flexWrap: 'wrap',
    },
    legendItem: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    legendLine: {
      width: '20px',
      height: '2px',
    },
    legendLabel: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
    },
    legendLineCausality1: {
      width: '20px',
      height: '2px',
      backgroundColor: ChartConfig.CASUALITY_CHART.CAUSALITY_1_COLOR,
    },
    legendLineCausality2: {
      width: '20px',
      height: '2px',
      backgroundColor: ChartConfig.CASUALITY_CHART.CAUSALITY_2_COLOR,
    },
    legendLineCausality3: {
      width: '20px',
      height: '2px',
      backgroundColor: ChartConfig.CASUALITY_CHART.CAUSALITY_3_COLOR,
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

interface CasualityChartLegendProps {
  showCausality1: boolean;
  showCausality2: boolean;
  showCausality3: boolean;
  onCausality1Change: (checked: boolean) => void;
  onCausality2Change: (checked: boolean) => void;
  onCausality3Change: (checked: boolean) => void;
}

const CasualityChartLegend: React.FC<CasualityChartLegendProps> = ({
  showCausality1,
  showCausality2,
  showCausality3,
  onCausality1Change,
  onCausality2Change,
  onCausality3Change,
}) => {
  const styles = useCasualityChartLegendStyles();

  return (
    <Box sx={styles.legendContainer}>
      <FormControlLabel
        control={
          <Checkbox
            checked={showCausality1}
            onChange={(e) => onCausality1Change(e.target.checked)}
            sx={styles.checkbox}
          />
        }
        label={
          <Box sx={styles.legendItem}>
            <Box sx={styles.legendLineCausality1} />
            <Typography variant="body2" color="whiteText" sx={styles.legendLabel}>
              Causality 1
            </Typography>
          </Box>
        }
        sx={styles.checkboxLabel}
      />
      <FormControlLabel
        control={
          <Checkbox
            checked={showCausality2}
            onChange={(e) => onCausality2Change(e.target.checked)}
            sx={styles.checkbox}
          />
        }
        label={
          <Box sx={styles.legendItem}>
            <Box sx={styles.legendLineCausality2} />
            <Typography variant="body2" color="whiteText" sx={styles.legendLabel}>
              Causality 2
            </Typography>
          </Box>
        }
        sx={styles.checkboxLabel}
      />
      <FormControlLabel
        control={
          <Checkbox
            checked={showCausality3}
            onChange={(e) => onCausality3Change(e.target.checked)}
            sx={styles.checkbox}
          />
        }
        label={
          <Box sx={styles.legendItem}>
            <Box sx={styles.legendLineCausality3} />
            <Typography variant="body2" color="whiteText" sx={styles.legendLabel}>
              Causality 3
            </Typography>
          </Box>
        }
        sx={styles.checkboxLabel}
      />
    </Box>
  );
};

export default CasualityChartLegend;

