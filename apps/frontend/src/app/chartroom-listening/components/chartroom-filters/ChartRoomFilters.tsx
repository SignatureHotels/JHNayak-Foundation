import { useState } from 'react';
import { Box, Typography, Button, Chip, Checkbox } from '@mui/material';
import Icon from '@mdi/react';
import { useChartRoomFiltersStyles } from './ChartRoomFilters.styles';
import { ComponentIcons, ComponentLabels } from '../../utils/constants';
import { filterCategories } from '../mock-data/filters';
import { chatRoomOptions, dedicatedSearchTags } from '../mock-data/chat-room';
import { SearchField } from '../../../../components/search-field';

const ChartRoomFilters = () => {
  const styles = useChartRoomFiltersStyles();
  const [selectedFilters, setSelectedFilters] = useState<Set<string>>(
    new Set(['china', 'social-media', 'douyin'])
  );
  const [selectedChatRooms, setSelectedChatRooms] = useState<Set<string>>(
    new Set()
  );
  const [searchValue, setSearchValue] = useState('');
  const [searchTags, setSearchTags] = useState<string[]>(dedicatedSearchTags);

  const handleFilterToggle = (optionId: string) => {
    setSelectedFilters((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(optionId)) {
        newSet.delete(optionId);
      } else {
        newSet.add(optionId);
      }
      return newSet;
    });
  };

  const handleChatRoomToggle = (optionId: string) => {
    setSelectedChatRooms((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(optionId)) {
        newSet.delete(optionId);
      } else {
        newSet.add(optionId);
      }
      return newSet;
    });
  };

  const handleRemoveFilter = (optionId: string) => {
    setSelectedFilters((prev) => {
      const newSet = new Set(prev);
      newSet.delete(optionId);
      return newSet;
    });
  };

  const handleRemoveTag = (tag: string) => {
    setSearchTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleClearFilters = () => {
    setSelectedFilters(new Set());
    setSelectedChatRooms(new Set());
    setSearchTags([]);
  };

  const getActiveFilterLabels = (): { id: string; label: string }[] => {
    const activeFilters: { id: string; label: string }[] = [];
    filterCategories.forEach((category) => {
      category.options.forEach((option) => {
        if (selectedFilters.has(option.id)) {
          activeFilters.push({ id: option.id, label: option.label });
        }
      });
    });
    return activeFilters;
  };

  const activeFilterLabels = getActiveFilterLabels();

  return (
    <Box sx={styles.container}>
      {/* Header */}
      <Box sx={styles.header}>
        <Box sx={styles.headerLeft}>
          <Box sx={styles.filterIcon}>
            <Icon path={ComponentIcons.FILTER} size={1} />
          </Box>
          <Typography sx={styles.filterTitle}>
            {ComponentLabels.FILTER}
          </Typography>
        </Box>
        <Button sx={styles.clearButton} onClick={handleClearFilters}>
          {ComponentLabels.CLEAR_FILTERS}
        </Button>
      </Box>

      {/* Scrollable Content */}
      <Box sx={styles.scrollableContent}>
        {/* Active Filters Tags */}
        {activeFilterLabels.length > 0 && (
          <Box sx={styles.activeFiltersContainer}>
            {activeFilterLabels.map((filter) => (
              <Chip
                key={filter.id}
                label={filter.label}
                onDelete={() => handleRemoveFilter(filter.id)}
                deleteIcon={<Icon path={ComponentIcons.CLOSE} size={0.75} />}
                sx={styles.activeFilterChip}
              />
            ))}
          </Box>
        )}

        {/* Filter Categories */}
        <Box sx={styles.categoriesContainer}>
          {filterCategories.map((category) => (
            <Box key={category.id} sx={styles.categorySection}>
              <Typography sx={styles.categoryTitle}>
                {category.label}
              </Typography>
              <Box sx={styles.optionsContainer}>
                {category.options.map((option) => {
                  const isSelected = selectedFilters.has(option.id);
                  return (
                    <Button
                      key={option.id}
                      onClick={() => handleFilterToggle(option.id)}
                      sx={styles.filterOption(isSelected)}
                    >
                      {option.label}
                    </Button>
                  );
                })}
              </Box>
            </Box>
          ))}

          {/* Chat Room Section */}
          <Box sx={styles.categorySection}>
            <Typography sx={styles.categoryTitle}>
              {ComponentLabels.CHAT_ROOM}
            </Typography>
            <Box sx={styles.chatRoomOptions}>
              {chatRoomOptions.map((option) => {
                const isSelected = selectedChatRooms.has(option.id);
                return (
                  <Box key={option.id} sx={styles.chatRoomOption}>
                    <Checkbox
                      checked={isSelected}
                      onChange={() => handleChatRoomToggle(option.id)}
                      sx={styles.checkbox}
                    />
                    <Typography sx={styles.chatRoomLabel}>
                      {option.label}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>

          {/* Dedicated Search Section */}
          <Box sx={styles.categorySection}>
            <Typography sx={styles.categoryTitle}>
              {ComponentLabels.DEDICATED_SEARCH}
            </Typography>
            <Box sx={styles.searchContainer}>
              <SearchField
                placeholder={ComponentLabels.SEARCH}
                value={searchValue}
                onChange={setSearchValue}
                fullWidth
              />
              {searchTags.length > 0 && (
                <Box sx={styles.tagsContainer}>
                  {searchTags.map((tag, index) => (
                    <Chip
                      key={index}
                      label={tag}
                      onDelete={() => handleRemoveTag(tag)}
                      deleteIcon={
                        <Icon path={ComponentIcons.CLOSE} size={0.75} />
                      }
                      sx={styles.searchTag}
                    />
                  ))}
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default ChartRoomFilters;
