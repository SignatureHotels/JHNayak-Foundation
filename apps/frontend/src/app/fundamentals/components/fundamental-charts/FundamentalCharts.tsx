import { useState } from 'react';
import { Box } from '@mui/material';
import FilterSection from './FilterSection';
import ChartsLayout from './ChartsLayout';
import { useFundamentalChartsStyles } from './FundamentalCharts.styles';
import { FilterPeriod } from '../../utils/period-mapping';

const FundamentalCharts = () => {
  const styles = useFundamentalChartsStyles();
  const [selectedPeriod, setSelectedPeriod] = useState<FilterPeriod>('Quarterly');

  return (
    <Box sx={styles.container}>
      <Box sx={styles.filterSectionWrapper}>
        <FilterSection
          selectedPeriod={selectedPeriod}
          onFilterChange={setSelectedPeriod}
        />
      </Box>
      <ChartsLayout selectedPeriod={selectedPeriod} />
    </Box>
  );
};

export default FundamentalCharts;
