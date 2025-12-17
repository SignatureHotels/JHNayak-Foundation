import { useState, useMemo, useEffect } from 'react';
import { Box } from '@mui/material';
import {
  dedicatedSearchTags,
} from '../../mock-data/chat-room';
import { useChatroomStocksChatSentiments } from '../../../../api-hooks/chatroom-listening/useChatroomStocksChatSentiments';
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
  stockId: number;
}

const ChartRoomFilters = ({ onFiltersChange, stockId }: ChartRoomFiltersProps) => {
  const styles = useChartRoomFiltersStyles();
  const {
    data: chatMessages = [],
    isLoading,
    isError,
  } = useChatroomStocksChatSentiments(stockId);

  // Transform API data to FilterCategory format
  const { filterCategories, chatRoomOptions } = useMemo(() => {
    // 1. Extract unique Countries
    const uniqueCountries = Array.from(
      new Set(chatMessages.map((m) => m.country).filter((c): c is string => !!c))
    ).sort();

    // 2. Extract unique Platforms
    const uniquePlatforms = Array.from(
      new Set(chatMessages.map((m) => m.platform).filter((p): p is string => !!p))
    ).sort();

    // 3. Extract unique Chat Rooms (Source Names)
    const uniqueSources = Array.from(
      new Set(chatMessages.map((m) => m.source_name).filter((s): s is string => !!s))
    ).sort();

    const categories = [
      {
        id: 'country',
        label: 'Country',
        options: uniqueCountries.map((c) => ({ id: c, label: c })),
      },
      {
        id: 'platform',
        label: 'Platform Category',
        options: uniquePlatforms.map((p) => ({ id: p, label: p })),
      },
    ];

    const rooms = uniqueSources.map((s) => ({ id: s, label: s }));

    return { filterCategories: categories, chatRoomOptions: rooms };
  }, [chatMessages]);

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
  }, [selectedFilters, selectedChatRooms, filterCategories, chatRoomOptions, onFiltersChange]);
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
