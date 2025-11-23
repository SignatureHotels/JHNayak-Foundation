import { useState } from 'react';
import { Box, Button, Menu, MenuItem } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS } from '../../utils/constants';
import {
  reactionOptions,
  featureOptions,
  timeOptions,
  FilterDropdownOption,
} from '../../mock-data/filter-options';
import { useFilterSectionStyles } from './FilterSection.styles';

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
              sx={styles.getMenuItem(selectedReaction === option.id)}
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
              sx={styles.getMenuItem(selectedFeature === option.id)}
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
              sx={styles.getMenuItem(selectedTime === option.id)}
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
