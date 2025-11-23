import { useState } from 'react';
import { Box, Button, Menu, MenuItem, useTheme, alpha } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS, COMPONENT_COLORS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import {
  reactionOptions,
  featureOptions,
  timeOptions,
  FilterDropdownOption,
} from '../../mock-data/filter-options';

const useFilterSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minWidth: 0,
    },
    filtersContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.backgroundColor(themeColors.grey2),
      ...commonStyles.borderRadius(1),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      padding: theme.spacing(1.5, 2),
    },
    dropdownButton: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      textTransform: 'none',
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(0.5),
      padding: `${theme.spacing(0.75)} ${theme.spacing(1.5)}`,
      minWidth: 'auto',
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
        border: `1px solid ${alpha(themeColors.white, 0.2)}`,
      },
      '& svg': {
        color: themeColors.white,
        ...commonStyles.ml(0.5),
      },
    },
    menu: {
      '& .MuiPaper-root': {
        ...commonStyles.backgroundColor(themeColors.grey2),
        border: `1px solid ${alpha(themeColors.white, 0.1)}`,
        ...commonStyles.borderRadius(0.5),
        ...commonStyles.mt(0.5),
      },
      '& .MuiList-root': {
        ...commonStyles.padding(0.5),
      },
    },
    menuItem: (isSelected: boolean) => ({
      color: isSelected ? themeColors.green : themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: isSelected
        ? theme.typography.button.fontWeight || 500
        : theme.typography.body2.fontWeight || 400,
      ...commonStyles.borderRadius(0.5),
      padding: theme.spacing(1, 1.5),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
    }),
  };
};

const FilterSection = () => {
  const styles = useFilterSectionStyles();
  const [reactionAnchor, setReactionAnchor] = useState<null | HTMLElement>(
    null
  );
  const [featureAnchor, setFeatureAnchor] = useState<null | HTMLElement>(null);
  const [timeAnchor, setTimeAnchor] = useState<null | HTMLElement>(null);

  const [selectedReaction, setSelectedReaction] = useState<string>('all');
  const [selectedFeature, setSelectedFeature] = useState<string>('all');
  const [selectedTime, setSelectedTime] = useState<string>('last-2-weeks');

  const handleReactionClick = (event: React.MouseEvent<HTMLElement>) => {
    setReactionAnchor(event.currentTarget);
  };

  const handleFeatureClick = (event: React.MouseEvent<HTMLElement>) => {
    setFeatureAnchor(event.currentTarget);
  };

  const handleTimeClick = (event: React.MouseEvent<HTMLElement>) => {
    setTimeAnchor(event.currentTarget);
  };

  const handleReactionClose = () => {
    setReactionAnchor(null);
  };

  const handleFeatureClose = () => {
    setFeatureAnchor(null);
  };

  const handleTimeClose = () => {
    setTimeAnchor(null);
  };

  const handleReactionSelect = (optionId: string) => {
    setSelectedReaction(optionId);
    handleReactionClose();
  };

  const handleFeatureSelect = (optionId: string) => {
    setSelectedFeature(optionId);
    handleFeatureClose();
  };

  const handleTimeSelect = (optionId: string) => {
    setSelectedTime(optionId);
    handleTimeClose();
  };

  const getSelectedLabel = (
    options: FilterDropdownOption[],
    selectedId: string
  ): string => {
    return (
      options.find((opt) => opt.id === selectedId)?.label || options[0].label
    );
  };

  return (
    <Box sx={styles.container}>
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
              sx={styles.menuItem(selectedReaction === option.id)}
            >
              {option.label}
            </MenuItem>
          ))}
        </Menu>

        <Button
          sx={styles.dropdownButton}
          onClick={handleFeatureClick}
          endIcon={<Icon path={COMPONENT_ICONS.CHEVRON_DOWN} size={0.75} />}
        >
          {getSelectedLabel(featureOptions, selectedFeature)}
        </Button>
        <Menu
          anchorEl={featureAnchor}
          open={Boolean(featureAnchor)}
          onClose={handleFeatureClose}
          sx={styles.menu}
        >
          {featureOptions.map((option) => (
            <MenuItem
              key={option.id}
              onClick={() => handleFeatureSelect(option.id)}
              sx={styles.menuItem(selectedFeature === option.id)}
            >
              {option.label}
            </MenuItem>
          ))}
        </Menu>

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
          {timeOptions.map((option) => (
            <MenuItem
              key={option.id}
              onClick={() => handleTimeSelect(option.id)}
              sx={styles.menuItem(selectedTime === option.id)}
            >
              {option.label}
            </MenuItem>
          ))}
        </Menu>
      </Box>
    </Box>
  );
};

export default FilterSection;
