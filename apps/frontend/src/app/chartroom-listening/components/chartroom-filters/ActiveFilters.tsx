import { Box, Chip, useTheme, alpha } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS, COMPONENT_COLORS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

interface ActiveFilter {
  id: string;
  label: string;
}

interface ActiveFiltersProps {
  filters: ActiveFilter[];
  onRemove: (id: string) => void;
}

const useActiveFiltersStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    activeFiltersContainer: {
      ...commonStyles.flexRowGap(1),
      flexWrap: 'wrap',
    },
    activeFilterChip: {
      ...commonStyles.backgroundColor(themeColors.grey1),
      color: themeColors.white,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      fontSize: theme.typography.body2.fontSize || '12px',
      height: theme.spacing(3),
      '& .MuiChip-label': {
        padding: '0 8px',
      },
      '& .MuiChip-deleteIcon': {
        color: themeColors.white,
        fontSize: theme.spacing(2),
        '&:hover': {
          color: themeColors.white,
          opacity: 0.7,
        },
      },
    },
  };
};

const ActiveFilters = ({ filters, onRemove }: ActiveFiltersProps) => {
  const styles = useActiveFiltersStyles();

  if (filters.length === 0) {
    return null;
  }

  return (
    <Box sx={styles.activeFiltersContainer}>
      {filters.map((filter) => (
        <Chip
          key={filter.id}
          label={filter.label}
          onDelete={() => onRemove(filter.id)}
          deleteIcon={<Icon path={COMPONENT_ICONS.CLOSE} size={0.75} />}
          sx={styles.activeFilterChip}
        />
      ))}
    </Box>
  );
};

export default ActiveFilters;

