import { Box, Chip } from '@mui/material';
import Icon from '@mdi/react';
import { useTheme } from '@mui/material';
import { ComponentIcons, ComponentColors } from '../../utils/constants';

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

  return {
    activeFiltersContainer: {
      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing(1),
    },
    activeFilterChip: {
      backgroundColor: ComponentColors.BG_GREY1,
      color: ComponentColors.TEXT_WHITE,
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      fontSize: '12px',
      height: '24px',
      '& .MuiChip-label': {
        padding: '0 8px',
      },
      '& .MuiChip-deleteIcon': {
        color: ComponentColors.TEXT_WHITE,
        fontSize: '16px',
        '&:hover': {
          color: ComponentColors.TEXT_WHITE,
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
          deleteIcon={<Icon path={ComponentIcons.CLOSE} size={0.75} />}
          sx={styles.activeFilterChip}
        />
      ))}
    </Box>
  );
};

export default ActiveFilters;

