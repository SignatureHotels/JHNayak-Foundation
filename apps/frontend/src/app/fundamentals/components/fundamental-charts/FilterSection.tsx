import { useState } from 'react';
import { Box, Typography, useTheme, alpha } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

type FilterOption = 'Quarterly' | 'Quarterly (TTM)' | 'Annually';

const useFilterSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      ...commonStyles.flexRowGap(0),
      justifyContent: 'center',
      ...commonStyles.flexAlignCenter,
      ...commonStyles.paddingTop(2),
    },
    subContainer: {
      ...commonStyles.flexRowGap(2),
      justifyContent: 'center',
      ...commonStyles.flexAlignCenter,
    },
    filterButton: (isActive: boolean) => ({
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      padding: `${theme.spacing(0.5)} ${theme.spacing(1)}`,
      cursor: 'pointer',
      backgroundColor: 'transparent',
      border: `1px solid ${themeColors.lightBlue}`,
      ...commonStyles.borderRadius(0.75),
      minWidth: 'auto',
    }),
    inactiveButtonText: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.5,
      textAlign: 'center',
      cursor: 'pointer',
      '&:hover': {
        opacity: 0.8,
      },
    },
    activeButtonText: {
      color: themeColors.lightBlue,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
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
