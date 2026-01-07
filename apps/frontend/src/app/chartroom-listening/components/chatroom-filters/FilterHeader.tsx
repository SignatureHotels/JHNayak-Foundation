import { Box, Typography, Button } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { useFilterHeaderStyles } from './ChatRoomFilters.styles';

interface FilterHeaderProps {
  onClear: () => void;
  onRefresh?: () => void;
}

const FilterHeader = ({ onClear, onRefresh }: FilterHeaderProps) => {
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
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button sx={styles.clearButton} onClick={onClear}>
          {COMPONENT_LABELS.CLEAR_FILTERS}
        </Button>
        {onRefresh && (
          <Button
            sx={{
              ...styles.clearButton,
              minWidth: 'auto',
              px: 1
            }}
            onClick={onRefresh}
          >
            <Icon path={COMPONENT_ICONS.REFRESH} size={0.8} />
          </Button>
        )}
      </Box>
    </Box>
  );
};

export default FilterHeader;
