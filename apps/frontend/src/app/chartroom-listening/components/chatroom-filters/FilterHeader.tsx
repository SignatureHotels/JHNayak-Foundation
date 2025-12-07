import { Box, Typography, Button } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { useFilterHeaderStyles } from './ChatRoomFilters.styles';

interface FilterHeaderProps {
  onClear: () => void;
}

const FilterHeader = ({ onClear }: FilterHeaderProps) => {
  const styles = useFilterHeaderStyles();

  return (
    <Box sx={styles.header}>
      <Box sx={styles.headerLeft}>
        <Box sx={styles.filterIcon}>
          <Icon path={COMPONENT_ICONS.FILTER} size={1} />
        </Box>
        <Typography variant="h6" sx={styles.filterTitle}>
          {COMPONENT_LABELS.FILTER}
        </Typography>
      </Box>
      <Button sx={styles.clearButton} onClick={onClear}>
        {COMPONENT_LABELS.CLEAR_FILTERS}
      </Button>
    </Box>
  );
};

export default FilterHeader;
