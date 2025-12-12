import { StocksChatroomFilters } from '@ef-workspace/shared-utility';
import { FilterCategory, FilterOption } from '../mock-data/filters';

/**
 * Transforms API filter data into FilterCategory format
 * Groups filters by filter_type and only includes 'country' and 'platform'
 * Deduplicates filter values within each type
 */
export const transformFiltersFromApi = (
  apiFilters: StocksChatroomFilters[]
): FilterCategory[] => {
  if (!Array.isArray(apiFilters) || apiFilters.length === 0) {
    return [];
  }

  // Group filters by filter_type and deduplicate by filter_value
  const filtersByType = apiFilters.reduce(
    (acc, filter) => {
      const type = filter.filter_type?.toLowerCase()?.trim();
      const value = filter.filter_value?.trim();
      
      // Only process valid country or platform filters with values
      if (type && value && (type === 'country' || type === 'platform')) {
        if (!acc[type]) {
          acc[type] = new Map<string, FilterOption>();
        }
        
        // Use filter_value as key to deduplicate (keep first occurrence)
        if (!acc[type].has(value)) {
          const id = `${type}-${filter.filter_id || Date.now()}`;
          acc[type].set(value, {
            id,
            label: value,
          });
        }
      }
      return acc;
    },
    {} as Record<string, Map<string, FilterOption>>
  );

  const categories: FilterCategory[] = [];

  // Add Country category if it exists
  if (filtersByType.country && filtersByType.country.size > 0) {
    categories.push({
      id: 'country',
      label: 'Country',
      options: Array.from(filtersByType.country.values()),
    });
  }

  // Add Platform Category if it exists
  if (filtersByType.platform && filtersByType.platform.size > 0) {
    categories.push({
      id: 'platform',
      label: 'Platform Category',
      options: Array.from(filtersByType.platform.values()),
    });
  }

  return categories;
};

