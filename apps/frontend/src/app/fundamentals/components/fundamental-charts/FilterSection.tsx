import { Box, Typography } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { useFilterSectionStyles } from './FilterSection.styles';
import { FilterPeriod } from '../../utils/period-mapping';

interface FilterSectionProps {
  selectedPeriod: FilterPeriod;
  onFilterChange: (period: FilterPeriod) => void;
}

const FilterSection = ({
  selectedPeriod,
  onFilterChange,
}: FilterSectionProps) => {
  const styles = useFilterSectionStyles();

  const filterOptions: FilterPeriod[] = [
    'Quarterly',
    //'Quarterly (TTM)',
    'Annually',
  ];

  const handleFilterClick = (option: FilterPeriod) => {
    onFilterChange(option);
  };

  return (
    <Box sx={styles.container}>
      <Box sx={styles.subContainer}>
        {filterOptions.map((option) => {
          const isActive = selectedPeriod === option;
          return isActive ? (
            <CardLayout
              key={option}
              variant="black"
              onClick={() => handleFilterClick(option)}
              sx={styles.filterButton(isActive)}
            >
              <Typography variant="body2" sx={styles.activeButtonText}>
                {option}
              </Typography>
            </CardLayout>
          ) : (
            <Typography
              key={option}
              variant="body2"
              onClick={() => handleFilterClick(option)}
              sx={styles.inactiveButtonText}
            >
              {option}
            </Typography>
          );
        })}
      </Box>
    </Box>
  );
};

export default FilterSection;
