import { Box, Typography } from '@mui/material';
import { ICellRendererParams } from 'ag-grid-community';
import { themeColors } from '../../../../theme/palette';

interface VolumeCellRendererProps extends ICellRendererParams {
  value: keyof typeof VOLUME_LEVELS;
}

const VOLUME_LEVELS = {
  Low: 'Low',
  Medium: 'Med',
  High: 'High',
} as const;

const useVolumeCellRendererStyles = (value: keyof typeof VOLUME_LEVELS) => {
  // Based on first image: Low = green, Med = yellow/warning, High = red
  const textColor =
    value === 'Low'
      ? themeColors.green
      : value === 'Medium'
      ? themeColors.warning
      : themeColors.red;

  return {
    root: {
      display: 'flex',
      alignItems: 'center',
      height: '100%',
    },
    text: {
      color: textColor,
    },
  };
};

const VolumeCellRenderer = ({ value }: VolumeCellRendererProps) => {
  const styles = useVolumeCellRendererStyles(value);
  const displayValue = VOLUME_LEVELS[value] || value;

  return (
    <Box sx={styles.root}>
      <Typography variant="body1" sx={styles.text}>
        {displayValue}
      </Typography>
    </Box>
  );
};

export default VolumeCellRenderer;
