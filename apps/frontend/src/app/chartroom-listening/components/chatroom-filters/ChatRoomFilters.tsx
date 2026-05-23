import { useState, useMemo, useEffect, useRef } from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';
import { themeColors } from '../../../../theme/palette';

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
  influencers: string[];
  chatRooms: string[];
  searchQuery?: string;
  searchTags?: string[];
}

interface ChartRoomFiltersProps {
  onFiltersChange?: (filters: ChatRoomFilterState) => void;
  stockId: number;
  startDate?: string;
  externalSearchQuery?: string;
}

import { useStockMetadata } from '../../../../api-hooks/chatroom-listening/useStockMetadata';

const ChartRoomFilters = ({
  onFiltersChange,
  stockId,
  startDate,
  externalSearchQuery,
}: ChartRoomFiltersProps) => {
  const styles = useChartRoomFiltersStyles();
  /* eslint-enable react-hooks/exhaustive-deps */

  const { data: stockMetadata, isLoading: isMetadataLoading, isError: isMetadataError } = useStockMetadata(stockId);

  // Transform API data to FilterCategory format
  const { filterCategories, chatRoomOptions } = useMemo(() => {
    let uniqueCountries: string[] = [];
    let uniquePlatforms: string[] = [];
    let uniqueInfluencers: string[] = [];
    let uniqueSources: string[] = [];

    if (stockMetadata) {
      // Map API response fields to expected arrays
      uniqueCountries = stockMetadata.countries || [];
      uniquePlatforms = stockMetadata.platforms || [];
      uniqueInfluencers = stockMetadata.influencers || [];
      // Map 'source_names' or 'main_source_urls' to uniqueSources
      if (stockMetadata.source_names && stockMetadata.source_names.length > 0) {
        uniqueSources = stockMetadata.source_names;
      } else if (stockMetadata.main_source_urls && stockMetadata.main_source_urls.length > 0) {
        uniqueSources = stockMetadata.main_source_urls;
      } else {
        uniqueSources = [];
      }
    }

    const categories = [
      {
        id: 'country',
        label: 'Country',
        options: uniqueCountries.map((c) => ({ id: c, label: c })),
      },
      {
        id: 'platform',
        label: 'Platform Category',
        options: [
          ...uniquePlatforms.map((p) => ({ id: p, label: p })),
          { id: 'Influencers', label: 'Influencers' } // Add Influencers as a platform option
        ],
      },
      // Removed separate Influencers category
    ];

    const rooms = [
      { id: 'all', label: 'All' }, // Add All option
      ...uniqueSources.map((s) => ({ id: s, label: s })),
      ...uniqueInfluencers.map((i) => ({ id: i, label: i })) // Add influencers to chat rooms
    ];

    return { filterCategories: categories, chatRoomOptions: rooms };
  }, [stockMetadata]);

  const [selectedFilters, setSelectedFilters] = useState<Set<string>>(
    new Set()
  );
  const [selectedChatRooms, setSelectedChatRooms] = useState<Set<string>>(
    new Set()
  );
  const [searchValue, setSearchValue] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [searchTags, setSearchTags] = useState<string[]>([]);
  const hasInitialized = useRef(false);

  // Initialize with All selected (Exclusive Mode)
  useEffect(() => {
    if (chatRoomOptions.length > 0 && selectedChatRooms.size === 0 && !hasInitialized.current) {
      setSelectedChatRooms(new Set(['all']));
      hasInitialized.current = true;
    }
  }, [chatRoomOptions]);

  // NEW: Sync internal search state with externalSearchQuery
  useEffect(() => {
    if (externalSearchQuery !== undefined) {
      setSearchValue(externalSearchQuery);
      setAppliedSearch(externalSearchQuery);
    }
  }, [externalSearchQuery]);

  /* eslint-disable react-hooks/exhaustive-deps */
  useEffect(() => {
    if (!onFiltersChange) return;

    const activeCountries: string[] = [];
    const activePlatforms: string[] = [];
    const activeInfluencers: string[] = [];
    const activeChatRooms: string[] = [];

    const knownInfluencers = stockMetadata?.influencers || [];

    // Map selected IDs to values for Countries and Platforms
    filterCategories.forEach((category) => {
      category.options.forEach((option) => {
        if (selectedFilters.has(option.id)) {
          if (category.id === 'country') {
            activeCountries.push(option.label);
          } else if (category.id === 'platform') {
            if (option.label === 'Influencers') {
              activeInfluencers.push(...knownInfluencers);
            } else {
              activePlatforms.push(option.label);
            }
          }
        }
      });
    });

    // Check if "All" is selected in Chat Rooms
    // If "All" is selected, we send EMPTY arrays for chatRooms and influencers (unless overridden by platform selection)
    // Empty array implies "Fetch All" in the backend usually.
    // However, if we sent full lists, the backend likely does AND logic (Source IN list AND Author IN list), which restricts results.
    // So "All" -> No Filter is safer.

    // Check if "All" is selected in Chat Rooms
    if (!selectedChatRooms.has('all')) {
      // Only specific filters selected
      if (selectedChatRooms.size === 0) {
        activeChatRooms.push('NONE');
      } else {
        chatRoomOptions.forEach((option) => {
          if (selectedChatRooms.has(option.id)) {
            if (option.id === 'all') return;

            const label = option.label;
            if (knownInfluencers.includes(label)) {
              activeInfluencers.push(label);
            } else {
              activeChatRooms.push(label);
            }
          }
        });
      }
    } else {
      // "All" is selected.
      // We do NOT populate activeChatRooms or activeInfluencers from this list,
      // effectively requesting "Any Source" and "Any Influencer" (matches everything).
      // NOTE: If 'Influencers' platform was selected above, activeInfluencers might already be populated.
      // If 'All' chatrooms selected, usually that overrides everything in that section.
      // So we leave activeChatRooms empty.
      // But what if 'Influencers' Platform is selected? That means "All Influencers".
      // If 'All' Chatrooms (Sources) is selected, does it mean "All Sources"?
      // If I have [All Sources] AND [All Influencers], result is [All Influencer Messages].
      // If I have [All Sources] AND [No Influencer Filter], result is [All Messages].

      // If "All" checkbox is checked, user expects [All Messages].
      // So we should enforce empty arrays.
      // But wait, if 'Influencers' PLATFORM button is checked, user expects ONLY influencers.
      // If 'ChatRoom All' is ALSO checked, is there a conflict?
      // ChatRoom list *contains* influencers now.
      // If I check 'Influencers' platform button, usually the list might filter or auto-select?
      // Assuming independent:
      // If 'All' is checked in ChatRoom list, it implies "Any Source/Author in this list".
      // Use empty arrays for the list part. 
      // If platform populated `activeInfluencers`, we might want to keep that?
      // Actually, if "All" is checked in the list, it visually includes the influencers in the list.
      // So if "All" is checked, we really want NO filters (Show everything).
      // Implementation: Don't add anything to the arrays from the loop.
      // Existing `activeInfluencers` (from Platform) remains.
      // If Platform='Influencers' (All Infs) AND ChatRoom='All' (All Sources).
      // Result: Source=Any AND Author=AnyKnown. -> Show all influencer posts.
      // This seems consistent.
    }

    onFiltersChange({
      countries: activeCountries,
      platforms: activePlatforms,
      influencers: activeInfluencers, // Deduplication ref is smart but array push is fine for now (backend handles?) -> better to uniq if possible but let's stick to simple
      chatRooms: activeChatRooms,
      searchQuery: appliedSearch,
      searchTags: searchTags,
    });
  }, [selectedFilters, selectedChatRooms, appliedSearch, searchTags, filterCategories, chatRoomOptions, onFiltersChange, stockMetadata]);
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

      if (optionId === 'all') {
        if (newSet.has('all')) {
          // Keep "All" selected to avoid an empty state.
          return new Set(['all']);
        } else {
          // If All is unchecked, checking it -> Select ONLY All (Exclusive)
          return new Set(['all']);
        }
      } else {
        // Toggle individual option
        if (newSet.has('all')) {
          // If we are currently in "All" mode, switching to specific mode
          // We clear 'all', and select the clicked item
          return new Set([optionId]);
        }

        // Standard Toggle
        if (newSet.has(optionId)) {
          newSet.delete(optionId);
        } else {
          newSet.add(optionId);
        }
        // If user unselects the last specific option, fallback to "All".
        if (newSet.size === 0) {
          return new Set(['all']);
        }
        return newSet;
      }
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
    setSelectedChatRooms(new Set(['all']));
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
    // If it's a Country, Platform, or Influencer
    if (option.type === 'Country' || option.type === 'Platform Category' || option.type === 'Influencers') {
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
      <FilterHeader
        onClear={handleClearFilters}
        onRefresh={() => window.location.reload()}
      />

      <Box sx={styles.scrollableContent}>
        <ActiveFilters
          filters={activeFilterLabels}
          onRemove={handleRemoveFilter}
        />

        <Box sx={styles.categoriesContainer}>
          {isMetadataLoading ? (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '400px',
                gap: 2,
              }}
            >
              <CircularProgress
                size={40}
                thickness={4}
                sx={{ color: themeColors.lightBlue }}
              />
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Loading filters...
              </Typography>
            </Box>
          ) : isMetadataError ? (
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
