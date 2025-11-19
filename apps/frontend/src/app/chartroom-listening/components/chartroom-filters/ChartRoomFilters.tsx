import { useState } from 'react';
import { Box } from '@mui/material';
import { useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';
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

  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      width: '230px',
      maxHeight: '700px',
      backgroundColor: ComponentColors.BG_BLACK,
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      padding: theme.spacing(2),
      gap: theme.spacing(2),
      overflow: 'hidden',
    },
    scrollableContent: {
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minHeight: 0,
      overflowY: 'auto',
      gap: theme.spacing(2),
      // Hide scrollbar
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
    },
    categoriesContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(3),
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
