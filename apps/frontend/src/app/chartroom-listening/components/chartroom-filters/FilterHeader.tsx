import { Box, Typography, Button, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

interface FilterHeaderProps {
  onClear: () => void;
}

const useFilterHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(1),
    },
    headerLeft: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    filterIcon: {
      ...commonStyles.flexAlignCenter,
      '& svg': {
        color: themeColors.white,
      },
    },
    filterTitle: {
      color: themeColors.white,
      fontSize: theme.typography.h6.fontSize || '16px',
      fontWeight: theme.typography.h6.fontWeight || 600,
      lineHeight: 1.25,
    },
    clearButton: {
      color: themeColors.green,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.button.fontWeight || 500,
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
          <Icon path={COMPONENT_ICONS.FILTER} size={1} />
        </Box>
        <Typography sx={styles.filterTitle}>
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
