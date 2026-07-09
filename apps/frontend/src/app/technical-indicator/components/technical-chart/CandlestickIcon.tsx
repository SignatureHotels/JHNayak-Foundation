import { Box } from '@mui/material';
import { useTechnicalChartStyles } from './TechnicalChart.styles';

const CandlestickIcon = () => {
  const styles = useTechnicalChartStyles();

  return (
    <Box
      component="svg"
      viewBox="0 0 24 24"
      aria-hidden="true"
      sx={styles.candlestickIcon}
    >
      <path
        d="M7 3v5M7 16v5M17 3v4M17 15v6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M4.8 8h4.4v8H4.8zM14.8 7h4.4v8h-4.4z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </Box>
  );
};

export default CandlestickIcon;
