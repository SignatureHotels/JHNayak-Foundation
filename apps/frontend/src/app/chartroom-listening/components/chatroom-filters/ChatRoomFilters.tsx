import { useState, useMemo, useEffect } from 'react';
import { Box } from '@mui/material';
import {
  chatRoomOptions,
  dedicatedSearchTags,
} from '../../mock-data/chat-room';
import { useStocksChatroomFilters } from '../../../../api-hooks/chatroom-listening/useStocksChatroomFilters';
import { transformFiltersFromApi } from '../../utils/transformFilters';
import FilterHeader from './FilterHeader';
import ActiveFilters from './ActiveFilters';
import FilterCategory from './FilterCategory';
import ChatRoomSection from './ChatRoomSection';
import DedicatedSearchSection from './DedicatedSearchSection';
import { useChartRoomFiltersStyles } from './ChatRoomFilters.styles';

// Define Filter State Interface
export interface ChatRoomFilterState {
  countries: string[];
  platforms: string[];
  chatRooms: string[];
}

interface ChartRoomFiltersProps {
  onFiltersChange?: (filters: ChatRoomFilterState) => void;
}

const ChartRoomFilters = ({ onFiltersChange }: ChartRoomFiltersProps) => {
  const styles = useChartRoomFiltersStyles();
  const {
    data: apiFilters = [],
    isLoading,
    isError,
  } = useStocksChatroomFilters();

  // Transform API data to FilterCategory format
  const filterCategories = useMemo(() => {
    return transformFiltersFromApi(apiFilters);
  }, [apiFilters]);

  const [selectedFilters, setSelectedFilters] = useState<Set<string>>(
    new Set()
  );
  const [selectedChatRooms, setSelectedChatRooms] = useState<Set<string>>(
    new Set()
  );
  const [searchValue, setSearchValue] = useState('');
  const [searchTags, setSearchTags] = useState<string[]>(dedicatedSearchTags);
  /* eslint-disable react-hooks/exhaustive-deps */
  useEffect(() => {
    if (!onFiltersChange) return;

    const activeCountries: string[] = [];
    const activePlatforms: string[] = [];
    const activeChatRooms: string[] = [];

    // Map selected IDs to values for Countries and Platforms
    filterCategories.forEach((category) => {
      category.options.forEach((option) => {
        if (selectedFilters.has(option.id)) {
          if (category.id === 'country') {
            activeCountries.push(option.label);
          } else if (category.id === 'platform') {
            activePlatforms.push(option.label);
          }
        }
      });
    });

    // Map selected IDs to values for Chat Rooms
    // If 'all' is selected or no specific rooms selected, we might want to handle that logic
    // But here we just pass what is selected
    // Note: 'All' button logic usually clears specific selections or is a toggle.
    // Looking at mock data usage, let's just map selected ChatRoom IDs to their labels
    chatRoomOptions.forEach((option) => {
      if (selectedChatRooms.has(option.id)) {
        activeChatRooms.push(option.label);
      }
    });

    onFiltersChange({
      countries: activeCountries,
      platforms: activePlatforms,
      chatRooms: activeChatRooms,
    });
  }, [selectedFilters, selectedChatRooms, filterCategories, onFiltersChange]);
  /* eslint-enable react-hooks/exhaustive-deps */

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
          {isLoading ? (
            <Box sx={{ color: 'text.secondary', textAlign: 'center', py: 2 }}>
              Loading filters...
            </Box>
          ) : isError ? (
            <Box sx={{ color: 'error.main', textAlign: 'center', py: 2 }}>
              Failed to load filters
            </Box>
          ) : (
            <>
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
            </>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default ChartRoomFilters;
