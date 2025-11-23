import React from 'react';
import { Box, Checkbox, FormControlLabel, Typography } from '@mui/material';
import { useCasualityChartLegendStyles } from './CasualityChartLegend.styles';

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
            <Typography variant="body2" sx={styles.legendLabel}>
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
            <Typography variant="body2" sx={styles.legendLabel}>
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
            <Typography variant="body2" sx={styles.legendLabel}>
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

