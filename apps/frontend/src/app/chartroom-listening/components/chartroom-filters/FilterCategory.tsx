import { Box, Typography, Button, useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { FilterCategory as FilterCategoryType } from '../../mock-data/filters';

interface FilterCategoryProps {
  category: FilterCategoryType;
  selectedFilters: Set<string>;
  onToggle: (optionId: string) => void;
}

const useFilterCategoryStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    categorySection: {
      ...commonStyles.flexColumnGap(1.5),
    },
    categoryTitle: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.button.fontWeight || 500,
      lineHeight: 1.5,
    },
    optionsContainer: {
      ...commonStyles.flexRowGap(1),
      flexWrap: 'wrap',
    },
    filterOption: (isSelected: boolean) => ({
      color: isSelected ? themeColors.green : themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      textTransform: 'none',
      border: `1px solid ${
        isSelected ? themeColors.green : alpha(themeColors.white, 0.1)
      }`,
      ...commonStyles.borderRadius(1),
      padding: `${theme.spacing(0.5)} ${theme.spacing(1.5)}`,
      minWidth: 'auto',
      backgroundColor: 'transparent',
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.05),
        border: `1px solid ${
          isSelected ? themeColors.green : alpha(themeColors.white, 0.2)
        }`,
      },
    }),
  };
};

const FilterCategory = ({
  category,
  selectedFilters,
  onToggle,
}: FilterCategoryProps) => {
  const styles = useFilterCategoryStyles();

  return (
    <Box sx={styles.categorySection}>
      <Typography sx={styles.categoryTitle}>{category.label}</Typography>
      <Box sx={styles.optionsContainer}>
        {category.options.map((option) => {
          const isSelected = selectedFilters.has(option.id);
          return (
            <Button
              key={option.id}
              onClick={() => onToggle(option.id)}
              sx={styles.filterOption(isSelected)}
            >
              {option.label}
            </Button>
          );
        })}
      </Box>
    </Box>
  );
};

export default FilterCategory;
