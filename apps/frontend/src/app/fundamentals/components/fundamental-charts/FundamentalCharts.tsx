import { Box, useTheme } from '@mui/material';
import FilterSection from './FilterSection';
import ChartsLayout from './ChartsLayout';

const useFundamentalChartsStyles = () => {
  const theme = useTheme();

  return {
    container: {
      width: '100%',
      marginTop: theme.spacing(0),
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(2),
    },
    filterSectionWrapper: {
      width: '100%',
      display: 'flex',
      justifyContent: 'center',
    },
  };
};

const FundamentalCharts = () => {
  const styles = useFundamentalChartsStyles();

  return (
    <Box sx={styles.container}>
      <Box sx={styles.filterSectionWrapper}>
        <FilterSection />
      </Box>
      <ChartsLayout />
    </Box>
  );
};

export default FundamentalCharts;
