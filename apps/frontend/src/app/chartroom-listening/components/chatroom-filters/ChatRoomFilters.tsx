import { useState, useMemo, useEffect } from 'react';
import { Box } from '@mui/material';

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
  searchQuery?: string;
  searchTags?: string[];
}

interface ChartRoomFiltersProps {
  onFiltersChange?: (filters: ChatRoomFilterState) => void;
  stockId: number;
  startDate?: string;
}

const ChartRoomFilters = ({
  onFiltersChange,
  stockId,
  startDate,
}: ChartRoomFiltersProps) => {
  const styles = useChartRoomFiltersStyles();
  const {
    data: chatMessages = [],
    isLoading,
    isError,
  } = useChatroomStocksChatSentiments(stockId, { startDate });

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
  const [appliedSearch, setAppliedSearch] = useState('');
  const [searchTags, setSearchTags] = useState<string[]>([]);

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
      searchQuery: appliedSearch,
      searchTags: searchTags,
    });
  }, [selectedFilters, selectedChatRooms, appliedSearch, searchTags, filterCategories, chatRoomOptions, onFiltersChange]);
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

  const handleSearchSubmit = () => {
    const term = searchValue.trim();
    if (!term) return;

    let matchFound = false;
    const lowerTerm = term.toLowerCase();

    // 1. Check Filter Categories (Country, Platform)
    filterCategories.forEach((category) => {
      category.options.forEach((option) => {
        if (option.label.toLowerCase() === lowerTerm) {
          handleFilterToggle(option.id);
          matchFound = true;
        }
      });
    });

    // 2. Check Chat Rooms
    if (!matchFound) {
      chatRoomOptions.forEach((option) => {
        if (option.label.toLowerCase() === lowerTerm) {
          handleChatRoomToggle(option.id);
          matchFound = true;
        }
      });
    }

    if (matchFound) {
      setSearchValue(''); // Clear input on successful filter match
      setAppliedSearch(''); // Ensure no text search is applied if filter was matched
    } else {
      setAppliedSearch(term);
    }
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

  // Aggregate options for Autocomplete
  const searchOptions = useMemo(() => {
    const options: { id: string; label: string; type: string }[] = [];

    filterCategories.forEach(category => {
      category.options.forEach(option => {
        options.push({ ...option, type: category.label });
      });
    });

    chatRoomOptions.forEach(option => {
      options.push({ ...option, type: 'Chat Room' });
    });

    return options;
  }, [filterCategories, chatRoomOptions]);

  const handleSearchOptionSelect = (option: { id: string; label: string; type: string }) => {
    // If it's a Country or Platform
    if (option.type === 'Country' || option.type === 'Platform Category') {
      handleFilterToggle(option.id);
    }
    // If it's a Chat Room
    else if (option.type === 'Chat Room') {
      handleChatRoomToggle(option.id);
    }

    setSearchValue('');
    setAppliedSearch('');
  };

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
                onSearchSubmit={handleSearchSubmit}
                options={searchOptions}
                onOptionSelect={handleSearchOptionSelect}
              />
            </>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default ChartRoomFilters;
