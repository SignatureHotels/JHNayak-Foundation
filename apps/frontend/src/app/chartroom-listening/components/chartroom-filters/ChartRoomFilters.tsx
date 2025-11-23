import { useState } from 'react';
import { Box, useTheme, alpha } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { filterCategories } from '../../mock-data/filters';
import {
  chatRoomOptions,
  dedicatedSearchTags,
} from '../../mock-data/chat-room';
import FilterHeader from './FilterHeader';
import ActiveFilters from './ActiveFilters';
import FilterCategory from './FilterCategory';
import ChatRoomSection from './ChatRoomSection';
import DedicatedSearchSection from './DedicatedSearchSection';

const useChartRoomFiltersStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(2),
      width: theme.spacing(28.75), // 230px / 8 = 28.75
      maxHeight: theme.spacing(87.5), // 700px / 8 = 87.5
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.padding(2),
      overflow: 'hidden',
    },
    scrollableContent: {
      ...commonStyles.flexColumnGap(2),
      flex: 1,
      minHeight: 0,
      overflowY: 'auto',
      // Hide scrollbar
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
    },
    categoriesContainer: {
      ...commonStyles.flexColumnGap(3),
    },
  };
};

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
      <FilterHeader onClear={handleClearFilters} />

      <Box sx={styles.scrollableContent}>
        <ActiveFilters
          filters={activeFilterLabels}
          onRemove={handleRemoveFilter}
        />

        <Box sx={styles.categoriesContainer}>
          {filterCategories.map((category) => (
            <FilterCategory
              key={category.id}
              category={category}
              selectedFilters={selectedFilters}
              onToggle={handleFilterToggle}
            />
          ))}

          <ChatRoomSection
            options={chatRoomOptions}
            selectedChatRooms={selectedChatRooms}
            onToggle={handleChatRoomToggle}
          />

          <DedicatedSearchSection
            searchValue={searchValue}
            onSearchChange={setSearchValue}
            searchTags={searchTags}
            onRemoveTag={handleRemoveTag}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default ChartRoomFilters;
