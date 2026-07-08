import { Box, Typography, Button, Menu, MenuItem, IconButton, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import { mdiFullscreen } from '@mdi/js';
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
  isSearchActive?: boolean;
  onClearSearch?: () => void;
  isManualFilterActive?: boolean;
  onClearFilters?: () => void;
  onFullscreen?: () => void;
  isModal?: boolean;
}

const ActiveChartBoxHeader = ({
  totalComments,
  displayedCount,
  onSelectFilter,
  isBarFilterActive = false,
  onClearBarFilter,
  isOverrideActive = false,
  onClearOverrideMessages,
  isSearchActive = false,
  onClearSearch,
  isManualFilterActive = false,
  onClearFilters,
  onFullscreen,
  isModal = false
}: ActiveChartBoxHeaderProps) => {
  const styles = useActiveChartBoxHeaderStyles();
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  // 'Reshares' intentionally omitted: neither the news-chat nor the
  // filtered-sentiment endpoint returns a share/repost count today, so the
  // filter can never match. Re-add once the backend exposes count_shares.
  const options = [
    'Date',
    'Sentiment Negative',
    'Sentiment Positive',
    'Likes',
    'Dislikes',
  ];

  const handleOpen = (event: MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => setAnchorEl(null);

  const handleSelect = (value: string) => {
    onSelectFilter?.(value);
    handleClose();
  };

  const showClearButton = Boolean(
    onClearFilters
      ? isBarFilterActive || isOverrideActive || isSearchActive || isManualFilterActive
      : (isBarFilterActive && onClearBarFilter) ||
      (isOverrideActive && onClearOverrideMessages) ||
      (isSearchActive && onClearSearch)
  );

  const handleClear = () => {
    if (onClearFilters) {
      onClearFilters();
    } else if (isSearchActive && onClearSearch) {
      onClearSearch();
    } else if (isOverrideActive && onClearOverrideMessages) {
      onClearOverrideMessages();
    } else if (isBarFilterActive && onClearBarFilter) {
      onClearBarFilter();
    }
  };

  return (
    <Box sx={{
      ...styles.header,
      borderBottom: isModal ? 'none' : styles.header.borderBottom,
    }}>
      <Box sx={styles.headerLeft}>
        {!isModal && (
          <Icon path={COMPONENT_ICONS.CHAT} size={1} color={themeColors.white} />
        )}
        <Typography
          variant="body2"
          sx={{
            ...styles.headerTitle,
            fontSize: isModal ? '1.05rem' : '0.875rem',
            fontWeight: isModal ? 600 : 500,
          }}
        >
          {isModal ? 'Active Chatbox' : COMPONENT_LABELS.ACTIVE_CHATBOX}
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
              padding: '4px 6px',
              marginRight: 0.5,
              fontSize: isModal ? '0.75rem' : '0.65rem',
              fontWeight: isModal ? 500 : 400,
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
              },
            }}
          >
            Clear Filter
          </Button>
        )}
        <Button
          sx={{
            ...styles.dropdownButton,
            fontSize: isModal ? '0.9rem' : '0.75rem',
            fontWeight: isModal ? 500 : 500,
            padding: isModal ? theme.spacing(0.5, 1) : theme.spacing(0.4, 0.8),
            marginLeft: 'auto',
          }}
          aria-haspopup="true"
          aria-expanded={open ? 'true' : undefined}
          onClick={handleOpen}
          endIcon={<Icon path={COMPONENT_ICONS.CHEVRON_DOWN} size={0.7} />}
        >
          {displayedCount ?? totalComments} {COMPONENT_LABELS.COMMENTS}
        </Button>
        {onFullscreen && (
          <IconButton
            onClick={onFullscreen}
            size="small"
            sx={{
              color: themeColors.white,
              padding: '4px 8px',
              marginLeft: -0.5,
              marginRight: 0.8,
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
              },
            }}
            aria-label="fullscreen"
          >
            <Icon path={mdiFullscreen} size={0.75} />
          </IconButton>
        )}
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
