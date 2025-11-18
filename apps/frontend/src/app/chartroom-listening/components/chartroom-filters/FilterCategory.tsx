import { Box, Typography, Button } from '@mui/material';
import { useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { FilterCategory as FilterCategoryType } from '../../mock-data/filters';

interface FilterCategoryProps {
  category: FilterCategoryType;
  selectedFilters: Set<string>;
  onToggle: (optionId: string) => void;
}

const useFilterCategoryStyles = () => {
  const theme = useTheme();

  return {
    categorySection: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(1.5),
    },
    categoryTitle: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 500,
      lineHeight: 1.5,
    },
    optionsContainer: {
      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing(1),
    },
    filterOption: (isSelected: boolean) => ({
      color: isSelected ? themeColors.green : ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
      textTransform: 'none',
      border: `1px solid ${
        isSelected ? themeColors.green : ComponentColors.BORDER_DEFAULT
      }`,
      borderRadius: theme.spacing(1),
      padding: `${theme.spacing(0.5)} ${theme.spacing(1.5)}`,
      minWidth: 'auto',
      backgroundColor: 'transparent',
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        border: `1px solid ${
          isSelected ? themeColors.green : ComponentColors.BORDER_HOVER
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
