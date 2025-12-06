import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { useFilterSectionStyles } from './FilterSection.styles';

type FilterOption = 'Quarterly' | 'Quarterly (TTM)' | 'Annually';

const FilterSection = () => {
  const styles = useFilterSectionStyles();
  const [selectedFilter, setSelectedFilter] =
    useState<FilterOption>('Annually');

  const filterOptions: FilterOption[] = [
    'Quarterly',
    'Quarterly (TTM)',
    'Annually',
  ];

  const handleFilterClick = (option: FilterOption) => {
    setSelectedFilter(option);
  };

  return (
    <Box sx={styles.container}>
      <Box sx={styles.subContainer}>
        {filterOptions.map((option) => {
          const isActive = selectedFilter === option;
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
