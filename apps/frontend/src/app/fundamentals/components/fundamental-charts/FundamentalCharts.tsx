import { Box } from '@mui/material';
import FilterSection from './FilterSection';
import ChartsLayout from './ChartsLayout';
import { useFundamentalChartsStyles } from './FundamentalCharts.styles';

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
