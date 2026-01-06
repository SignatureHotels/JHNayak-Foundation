import { Box, Typography, Button, Menu, MenuItem } from '@mui/material';
import Icon from '@mdi/react';
import { useState, MouseEvent } from 'react';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useActiveChartBoxHeaderStyles } from './ActiveChartBox.styles';

interface ActiveChartBoxHeaderProps {
  totalComments: number;
  displayedCount?: number;
  onSelectFilter?: (value: string) => void;
  isBarFilterActive?: boolean;
  onClearBarFilter?: () => void;
  isOverrideActive?: boolean;
  onClearOverrideMessages?: () => void;
}

const ActiveChartBoxHeader = ({
  totalComments,
  displayedCount,
  onSelectFilter,
  isBarFilterActive = false,
  onClearBarFilter,
  isOverrideActive = false,
  onClearOverrideMessages
}: ActiveChartBoxHeaderProps) => {
  const styles = useActiveChartBoxHeaderStyles();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const options = [
    'Date',
    'Sentiment Negative',
    'Sentiment Positive',
    'Likes',
    'Dislikes',
    'Reshares',
  ];

  const handleOpen = (event: MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => setAnchorEl(null);

  const handleSelect = (value: string) => {
    onSelectFilter?.(value);
    handleClose();
  };

  const showClearButton = (isBarFilterActive && onClearBarFilter) || (isOverrideActive && onClearOverrideMessages);
  const handleClear = () => {
    if (isOverrideActive && onClearOverrideMessages) {
      onClearOverrideMessages();
    } else if (isBarFilterActive && onClearBarFilter) {
      onClearBarFilter();
    }
  };

  return (
    <Box sx={styles.header}>
      <Box sx={styles.headerLeft}>
        <Icon path={COMPONENT_ICONS.CHAT} size={1} color={themeColors.white} />
        <Typography variant="body2" sx={styles.headerTitle}>
          {COMPONENT_LABELS.ACTIVE_CHATBOX}
        </Typography>
      </Box>
      <Box sx={styles.headerRight}>
        {showClearButton && (
          <Button
            onClick={handleClear}
            size="small"
            sx={{
              color: themeColors.white,
              minWidth: 'auto',
              padding: '4px 8px',
              marginRight: 1,
              fontSize: '0.75rem',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
              },
            }}
          >
            Clear Filter
          </Button>
        )}
        <Button
          sx={styles.dropdownButton}
          aria-haspopup="true"
          aria-expanded={open ? 'true' : undefined}
          onClick={handleOpen}
          endIcon={<Icon path={COMPONENT_ICONS.CHEVRON_DOWN} size={0.8} />}
        >
          {displayedCount ?? totalComments} {COMPONENT_LABELS.COMMENTS}
        </Button>
        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          MenuListProps={{ dense: true }}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          {options.map((option) => (
            <MenuItem
              key={option}
              onClick={() => handleSelect(option)}
              sx={styles.menuItem}
            >
              {option}
            </MenuItem>
          ))}
        </Menu>
      </Box>
    </Box>
  );
};

export default ActiveChartBoxHeader;
