import { Box, Typography } from '@mui/material';
import { ICellRendererParams } from 'ag-grid-community';

interface VolumeCellRendererProps extends ICellRendererParams {
  value: keyof typeof VOLUME_LEVELS;
}

const VOLUME_LEVELS = {
  Low: 'Low',
  Medium: 'Med',
  High: 'High',
};

const useVolumeCellRendererStyles = () => {
  return {
    root: {
      display: 'flex',
      alignItems: 'center',
      height: '100%',
    },
  };
};

const VolumeCellRenderer = ({ value }: VolumeCellRendererProps) => {
  const styles = useVolumeCellRendererStyles();
  const textColor =
    value === 'Low'
      ? 'greenText'
      : value === 'Medium'
      ? 'warningText'
      : 'redText';
  return (
    <Box sx={styles.root}>
      <Typography variant="body1" color={textColor}>
        {value}
      </Typography>
    </Box>
  );
};

export default VolumeCellRenderer;
