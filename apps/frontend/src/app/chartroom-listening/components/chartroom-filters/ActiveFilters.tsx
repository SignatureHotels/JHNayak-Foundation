import { Box, Chip } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS } from '../../utils/constants';
import { useActiveFiltersStyles } from './ChartRoomFilters.styles';

interface ActiveFilter {
  id: string;
  label: string;
}

interface ActiveFiltersProps {
  filters: ActiveFilter[];
  onRemove: (id: string) => void;
}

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

