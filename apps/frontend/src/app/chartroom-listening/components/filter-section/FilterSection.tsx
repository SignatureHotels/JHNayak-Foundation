import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import {
  Box,
  Button,
  Menu,
  MenuItem,
  Typography,
  IconButton,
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

  // Modal layout: RSI next to title, filters on top right
  if (showRSINextToTitle) {
    return (
      <Box sx={styles.container}>
        <Box sx={styles.topRow}>
          <Box sx={styles.titleWithRSI}>
            <Typography variant="h6" sx={styles.title}>
              {COMPONENT_LABELS.CASUALITY_ANALYSIS_WITH_SENTIMENT_SCORE}
            </Typography>
            <Typography variant="body2" sx={styles.rsiTextNextToTitle}>
              {rsiLabel}
            </Typography>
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
          </Box>
        </Box>
      </Box>
    );
  }

  // Default layout: RSI on top right, filters on bottom row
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
          <Typography variant="body2" sx={styles.rsiText}>
            {rsiLabel}
          </Typography>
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
