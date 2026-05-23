import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import {
  Box,
  Button,
  Menu,
  MenuItem,
  Typography,
  IconButton,
  FormControl,
  Select,
  Checkbox,
  ListItemText,
  SelectChangeEvent,
} from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import {
  reactionOptions,
  timeOptions,
  FilterDropdownOption,
} from '../../mock-data/filter-options';
import { useFilterSectionStyles } from './FilterSection.styles';
import { themeColors } from '../../../../theme/palette';

interface FilterSectionProps {
  onTimeChange?: (timeFilter: string) => void;
  onReactionChange?: (reactionFilter: string) => void;
  onFullscreenClick?: () => void;
  hideFullscreen?: boolean;
  showRSINextToTitle?: boolean;
  initialTimeFilter?: string;
  initialReactionFilter?: string;
  rsiValue?: number;
  customDateRange?: { start: Date | null; end: Date | null };
  onDateClick?: () => void;
  onResetDate?: () => void;
  /** Pre vs post-market sentiment overlay (filtered sentiment API). */
  sessionSentimentOverlay?: string[];
  onSessionSentimentOverlayChange?: (value: string[]) => void;
}

const FilterSection = ({
  onTimeChange,
  onReactionChange,
  onFullscreenClick,
  hideFullscreen = false,
  showRSINextToTitle = false,
  initialTimeFilter,
  initialReactionFilter,
  rsiValue,
  customDateRange,
  onDateClick,
  onResetDate,
  sessionSentimentOverlay = ['overall'],
  onSessionSentimentOverlayChange,
}: FilterSectionProps) => {
  const styles = useFilterSectionStyles();
  const [reactionAnchor, setReactionAnchor] = useState<null | HTMLElement>(
    null
  );
  const [timeAnchor, setTimeAnchor] = useState<null | HTMLElement>(null);

  const [selectedReaction, setSelectedReaction] = useState<string>(
    initialReactionFilter || 'all'
  );
  const [selectedTime, setSelectedTime] = useState<string>(
    initialTimeFilter || 'last-week'
  );

  // Sync selected values when initial props change
  useEffect(() => {
    if (initialReactionFilter !== undefined) {
      setSelectedReaction(initialReactionFilter);
    }
  }, [initialReactionFilter]);

  useEffect(() => {
    if (initialTimeFilter !== undefined) {
      setSelectedTime(initialTimeFilter);
    }
  }, [initialTimeFilter]);

  const handleReactionClick = (event: React.MouseEvent<HTMLElement>) => {
    setReactionAnchor(event.currentTarget);
  };


  const handleTimeClick = (event: React.MouseEvent<HTMLElement>) => {
    setTimeAnchor(event.currentTarget);
  };

  const handleReactionClose = () => {
    setReactionAnchor(null);
  };


  const handleTimeClose = () => {
    setTimeAnchor(null);
  };

  const handleReactionSelect = (optionId: string) => {
    setSelectedReaction(optionId);
    handleReactionClose();
    onReactionChange?.(optionId);
  };


  const handleTimeSelect = (optionId: string) => {
    setSelectedTime(optionId);
    handleTimeClose();
    onTimeChange?.(optionId);
  };

  const getSelectedLabel = (
    options: FilterDropdownOption[],
    selectedId: string
  ): string => {
    return (
      options.find((opt) => opt.id === selectedId)?.label || options[0].label
    );
  };

  const rsiLabel = rsiValue !== undefined ? `RSI: ${rsiValue.toFixed(2)}` : 'RSI';

  const handleSessionChange = (event: SelectChangeEvent<string[]>) => {
    const value = event.target.value as string[];
    if (!onSessionSentimentOverlayChange) return;

    // Handle "All" selection logic
    if (value.includes('all')) {
      if (!sessionSentimentOverlay.includes('all')) {
        // Just clicked "All" -> Select everything
        onSessionSentimentOverlayChange(['overall', 'premarket', 'postmarket', 'all']);
      } else {
        // "All" was already there, but maybe some specific one was clicked to UNSELECT it
        // This would remove 'all' from the value if the component was strictly multiple, 
        // but since we handle 'all' specially, we check the length.
        if (value.length < sessionSentimentOverlay.length) {
          onSessionSentimentOverlayChange(value.filter(v => v !== 'all'));
        }
      }
      return;
    }

    // If 'all' WAS selected but now it is NOT in value -> User explicitly unchecked "All"
    if (sessionSentimentOverlay.includes('all') && !value.includes('all')) {
      onSessionSentimentOverlayChange(['overall']);
      return;
    }

    // If all 3 specific ones are selected manually, add 'all'
    if (['overall', 'premarket', 'postmarket'].every(v => value.includes(v))) {
      onSessionSentimentOverlayChange(['overall', 'premarket', 'postmarket', 'all']);
      return;
    }

    onSessionSentimentOverlayChange(value);
  };

  const sessionSentimentDropdown = onSessionSentimentOverlayChange ? (
    <FormControl sx={styles.sessionToggleGroup}>
      <Select
        multiple
        value={sessionSentimentOverlay}
        onChange={handleSessionChange}
        renderValue={(selected) => {
          if (selected.includes('all')) return 'All Sessions';
          const labels = selected
            .map(s => {
              if (s === 'overall') return 'Overall';
              if (s === 'premarket') return 'Pre';
              if (s === 'postmarket') return 'Post';
              return '';
            })
            .filter(Boolean);
          return labels.length > 0 ? labels.join(', ') : 'Select';
        }}
        size="small"
        sx={styles.sessionSelect}
        MenuProps={{
          PaperProps: {
            sx: styles.menuPaper
          }
        }}
      >
        <MenuItem value="all">
          <Checkbox checked={sessionSentimentOverlay.includes('all')} size="small" />
          <ListItemText primary="All" />
        </MenuItem>
        <MenuItem value="overall">
          <Checkbox checked={sessionSentimentOverlay.includes('overall') || sessionSentimentOverlay.includes('all')} size="small" />
          <ListItemText primary="Overall" />
        </MenuItem>
        <MenuItem value="premarket">
          <Checkbox checked={sessionSentimentOverlay.includes('premarket') || sessionSentimentOverlay.includes('all')} size="small" />
          <ListItemText primary="Pre Market" />
        </MenuItem>
        <MenuItem value="postmarket">
          <Checkbox checked={sessionSentimentOverlay.includes('postmarket') || sessionSentimentOverlay.includes('all')} size="small" />
          <ListItemText primary="Post Market" />
        </MenuItem>
      </Select>
    </FormControl>
  ) : null;

  const sessionToggleCluster = sessionSentimentDropdown ? (
    <Box sx={styles.sessionRsiCluster}>{sessionSentimentDropdown}</Box>
  ) : null;

  const headerRsiLabel = (
    <Typography variant="body2" sx={{ ...styles.rsiTextNextToTitle, ...styles.headerRsi }}>
      {rsiLabel}
    </Typography>
  );

  // Modal layout: RSI top-right of title strip; Pre/Post stays with filters by time period
  if (showRSINextToTitle) {
    return (
      <Box sx={styles.container}>
        <Box sx={styles.topRow}>
          <Box sx={styles.modalTitleStrip}>
            <Typography variant="h6" sx={styles.title}>
              {COMPONENT_LABELS.CASUALITY_ANALYSIS_WITH_SENTIMENT_SCORE}
            </Typography>
            {headerRsiLabel}
          </Box>
          <Box sx={styles.filtersContainerModal}>
            <Button
              sx={styles.dropdownButton}
              onClick={handleReactionClick}
              endIcon={<Icon path={COMPONENT_ICONS.CHEVRON_DOWN} size={0.75} />}
            >
              {getSelectedLabel(reactionOptions, selectedReaction)}
            </Button>
            <Menu
              anchorEl={reactionAnchor}
              open={Boolean(reactionAnchor)}
              onClose={handleReactionClose}
              sx={styles.menu}
            >
              {reactionOptions.map((option) => (
                <MenuItem
                  key={option.id}
                  onClick={() => handleReactionSelect(option.id)}
                  sx={styles.getMenuItem(selectedReaction === option.id)}
                >
                  {option.label}
                </MenuItem>
              ))}
            </Menu>

            <Button
              sx={styles.dropdownButton}
              onClick={onDateClick}
            >
              {(customDateRange?.start && customDateRange?.end)
                ? `${format(customDateRange.start, 'MMM d, yyyy')} - ${format(customDateRange.end, 'MMM d, yyyy')}`
                : 'Date'
              }
            </Button>

            {!(customDateRange?.start && customDateRange?.end) ? (
              <>
                <Button
                  sx={styles.dropdownButton}
                  onClick={handleTimeClick}
                  endIcon={<Icon path={COMPONENT_ICONS.CHEVRON_DOWN} size={0.75} />}
                >
                  {getSelectedLabel(timeOptions, selectedTime)}
                </Button>
                <Menu
                  anchorEl={timeAnchor}
                  open={Boolean(timeAnchor)}
                  onClose={handleTimeClose}
                  sx={styles.menu}
                >
                  {timeOptions.filter(opt => opt.id !== 'custom').map((option) => (
                    <MenuItem
                      key={option.id}
                      onClick={() => handleTimeSelect(option.id)}
                      sx={styles.getMenuItem(selectedTime === option.id)}
                    >
                      {option.label}
                    </MenuItem>
                  ))}
                </Menu>
              </>
            ) : (
              <IconButton
                onClick={onResetDate}
                sx={{
                  ml: 1,
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  }
                }}
              >
                <Icon path={COMPONENT_ICONS.REFRESH} size={0.8} color={themeColors.white} />
              </IconButton>
            )}
            {sessionToggleCluster}
          </Box>
        </Box>
      </Box>
    );
  }

  // Default layout: RSI top-right of title row; Pre/Post on filter row next to time period
  return (
    <Box sx={styles.container}>
      <Box sx={styles.topRow}>
        <Box sx={styles.titleContainer}>
          <Typography variant="h6" sx={styles.title}>
            {COMPONENT_LABELS.CASUALITY_ANALYSIS_WITH_SENTIMENT_SCORE}
          </Typography>
          {showRSINextToTitle && (
            <Typography variant="body2" sx={styles.rsiTextNextToTitle}>
              {rsiLabel}
            </Typography>
          )}
        </Box>
        {showRSINextToTitle ? (
          <Box sx={styles.legendContainer}>
            <Box sx={styles.legendItem}>
              <Box sx={styles.getLegendLine(themeColors.green, true)} />
              <Typography variant="body2" sx={styles.legendText}>
                Sentiment Score
              </Typography>
            </Box>
            <Box sx={styles.legendItem}>
              <Box sx={styles.getLegendLine(themeColors.white, false)} />
              <Typography variant="body2" sx={styles.legendText}>
                Stock Price
              </Typography>
            </Box>
          </Box>
        ) : (
          headerRsiLabel
        )}
      </Box>

      <Box sx={styles.bottomRow}>
        <Box sx={styles.filtersContainer}>
          <Button
            sx={styles.dropdownButton}
            onClick={handleReactionClick}
            endIcon={<Icon path={COMPONENT_ICONS.CHEVRON_DOWN} size={0.75} />}
          >
            {getSelectedLabel(reactionOptions, selectedReaction)}
          </Button>
          <Menu
            anchorEl={reactionAnchor}
            open={Boolean(reactionAnchor)}
            onClose={handleReactionClose}
            sx={styles.menu}
          >
            {reactionOptions.map((option) => (
              <MenuItem
                key={option.id}
                onClick={() => handleReactionSelect(option.id)}
                sx={styles.getMenuItem(selectedReaction === option.id)}
              >
                {option.label}
              </MenuItem>
            ))}
          </Menu>

          <Button
            sx={styles.dropdownButton}
            onClick={onDateClick}
          >
            {(customDateRange?.start && customDateRange?.end)
              ? `${format(customDateRange.start, 'MMM d, yyyy')} - ${format(customDateRange.end, 'MMM d, yyyy')}`
              : 'Date'
            }
          </Button>

          {!(customDateRange?.start && customDateRange?.end) ? (
            <>
              <Button
                sx={styles.dropdownButton}
                onClick={handleTimeClick}
                endIcon={<Icon path={COMPONENT_ICONS.CHEVRON_DOWN} size={0.75} />}
              >
                {getSelectedLabel(timeOptions, selectedTime)}
              </Button>
              <Menu
                anchorEl={timeAnchor}
                open={Boolean(timeAnchor)}
                onClose={handleTimeClose}
                sx={styles.menu}
              >
                {timeOptions.filter(opt => opt.id !== 'custom').map((option) => (
                  <MenuItem
                    key={option.id}
                    onClick={() => handleTimeSelect(option.id)}
                    sx={styles.getMenuItem(selectedTime === option.id)}
                  >
                    {option.label}
                  </MenuItem>
                ))}
              </Menu>
            </>
          ) : (
            <IconButton
              onClick={onResetDate}
              sx={{
                ml: 1,
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                }
              }}
            >
              <Icon path={COMPONENT_ICONS.REFRESH} size={0.8} color={themeColors.white} />
            </IconButton>
          )}
          {sessionToggleCluster}
        </Box>

        {!hideFullscreen && (
          <IconButton
            sx={styles.fullscreenButton}
            size="small"
            onClick={onFullscreenClick}
          >
            <Icon
              path={COMPONENT_ICONS.FULLSCREEN}
              size={1}
              color={themeColors.white}
            />
          </IconButton>
        )}
      </Box>
    </Box>
  );
};

export default FilterSection;
