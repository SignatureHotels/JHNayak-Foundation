import { Box, Typography, Button } from '@mui/material';
import Icon from '@mdi/react';
import { useTheme } from '@mui/material';
import { ComponentIcons, ComponentLabels, ComponentColors } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';

interface FilterHeaderProps {
  onClear: () => void;
}

const useFilterHeaderStyles = () => {
  const theme = useTheme();

  return {
    header: {
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing(1),
    },
    headerLeft: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    filterIcon: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      '& svg': {
        color: ComponentColors.TEXT_WHITE,
      },
    },
    filterTitle: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '16px',
      fontWeight: 600,
      lineHeight: 1.25,
    },
    clearButton: {
      color: themeColors.green,
      fontSize: '14px',
      fontWeight: 500,
      textTransform: 'none',
      padding: 0,
      minWidth: 'auto',
      '&:hover': {
        backgroundColor: 'transparent',
        opacity: 0.8,
      },
    },
  };
};

const FilterHeader = ({ onClear }: FilterHeaderProps) => {
  const styles = useFilterHeaderStyles();

  return (
    <Box sx={styles.header}>
      <Box sx={styles.headerLeft}>
        <Box sx={styles.filterIcon}>
          <Icon path={ComponentIcons.FILTER} size={1} />
        </Box>
        <Typography sx={styles.filterTitle}>
          {ComponentLabels.FILTER}
        </Typography>
      </Box>
      <Button sx={styles.clearButton} onClick={onClear}>
        {ComponentLabels.CLEAR_FILTERS}
      </Button>
    </Box>
  );
};

export default FilterHeader;

