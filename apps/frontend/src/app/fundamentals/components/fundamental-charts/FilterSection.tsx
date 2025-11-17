import { useState } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { themeColors } from '../../../../theme/palette';

type FilterOption = 'Quarterly' | 'Quarterly (TTM)' | 'Annually';

const useFilterSectionStyles = () => {
  const theme = useTheme();

  return {
    container: {
      width: '100%',
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingTop: theme.spacing(2),
    },
    subContainer: {
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: theme.spacing(2),
    },
    filterButton: (isActive: boolean) => ({
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: `${theme.spacing(0.5)} ${theme.spacing(1)}`,
      cursor: 'pointer',
      backgroundColor: 'transparent',
      border: `1px solid ${themeColors.lightBlue}`,
      borderRadius: theme.spacing(0.75),
      minWidth: 'auto',
    }),
    inactiveButtonText: {
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
      textAlign: 'center',
      cursor: 'pointer',
      '&:hover': {
        opacity: 0.8,
      },
    },
    activeButtonText: {
      color: themeColors.lightBlue,
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
      textAlign: 'center',
    },
  };
};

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
              <Typography sx={styles.activeButtonText}>{option}</Typography>
            </CardLayout>
          ) : (
            <Typography
              key={option}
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
