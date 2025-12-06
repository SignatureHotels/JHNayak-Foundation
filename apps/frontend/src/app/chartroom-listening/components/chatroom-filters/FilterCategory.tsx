import { Box, Typography, Button } from '@mui/material';
import { FilterCategory as FilterCategoryType } from '../../mock-data/filters';
import { useFilterCategoryStyles } from './ChatRoomFilters.styles';

interface FilterCategoryProps {
  category: FilterCategoryType;
  selectedFilters: Set<string>;
  onToggle: (optionId: string) => void;
}

const FilterCategory = ({
  category,
  selectedFilters,
  onToggle,
}: FilterCategoryProps) => {
  const styles = useFilterCategoryStyles();

  return (
    <Box sx={styles.categorySection}>
      <Typography variant="body2" sx={styles.categoryTitle}>
        {category.label}
      </Typography>
      <Box sx={styles.optionsContainer}>
        {category.options.map((option) => {
          const isSelected = selectedFilters.has(option.id);
          return (
            <Button
              key={option.id}
              onClick={() => onToggle(option.id)}
              sx={styles.getFilterOption(isSelected)}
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
