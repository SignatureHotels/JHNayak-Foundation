import { Box, useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import FilterSection from './FilterSection';
import ChartsLayout from './ChartsLayout';

const useFundamentalChartsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      ...commonStyles.flexColumnGap(2),
    },
    filterSectionWrapper: {
      width: '100%',
      ...commonStyles.flexRowGap(0),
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
