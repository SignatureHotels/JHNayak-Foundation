import { useState, useEffect, useRef, useMemo } from 'react';
import { Box, Typography, Checkbox, Button } from '@mui/material';
import Icon from '@mdi/react';
import { useFilterStocksStyles } from './StocksGrid.styles';
import {
  ComponentIcons,
  FILTER_SENTIMENTS,
} from '../../utils/constants';
import { FilterOptions } from '../../utils/types';
import { CardLayout } from '../../../../components/card-layout';

interface FilterStocksProps {
  onFilterChange?: (filters: FilterOptions) => void;
  availableSectors?: string[];
  scopeKey?: string;
}

const FilterStocks = ({
  onFilterChange,
  availableSectors,
  scopeKey,
}: FilterStocksProps) => {
  const styles = useFilterStocksStyles();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedFilters, setSelectedFilters] = useState<FilterOptions>({
    sectors: [],
    sentiments: [],
    marketCaps: [],
  });

  // Keep selected sectors visible even if options refresh late/empty.
  const sectorsToDisplay = useMemo(() => {
    const fromScope = availableSectors ?? [];
    const merged = new Set<string>([...fromScope, ...selectedFilters.sectors]);
    return Array.from(merged).sort((a, b) => a.localeCompare(b));
  }, [availableSectors, selectedFilters.sectors]);

  useEffect(() => {
    if (sectorsToDisplay.length === 0) return;
    // Drop selections that no longer exist for the active scope.
    setSelectedFilters((prev) => {
      const allowed = new Set(sectorsToDisplay);
      const nextSectors = prev.sectors.filter((s) => allowed.has(s));
      if (nextSectors.length === prev.sectors.length) return prev;
      return { ...prev, sectors: nextSectors };
    });
  }, [sectorsToDisplay]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleSectorToggle = (sector: string) => {
    setSelectedFilters((prev) => {
      const newSectors = prev.sectors.includes(sector)
        ? prev.sectors.filter((s) => s !== sector)
        : [...prev.sectors, sector];
      return { ...prev, sectors: newSectors };
    });
  };

  const handleSentimentToggle = (sentiment: string) => {
    setSelectedFilters((prev) => {
      const newSentiments = prev.sentiments.includes(sentiment)
        ? prev.sentiments.filter((s) => s !== sentiment)
        : [...prev.sentiments, sentiment];
      return { ...prev, sentiments: newSentiments };
    });
  };

  const handleReset = () => {
    const resetFilters: FilterOptions = {
      sectors: [],
      sentiments: [],
      marketCaps: [],
    };
    setSelectedFilters(resetFilters);
    setIsOpen(false); // Close dropdown after reset
  };

  useEffect(() => {
    onFilterChange?.(selectedFilters);
  }, [selectedFilters, onFilterChange]);

  useEffect(() => {
    setSelectedFilters({
      sectors: [],
      sentiments: [],
      marketCaps: [],
    });
  }, [scopeKey]);

  return (
    <Box ref={containerRef} sx={styles.container}>
      <Button
        onClick={handleToggle}
        sx={styles.filterButton}
        variant="contained"
        color="fairButton"
        size="small"
        endIcon={
          <Box sx={styles.chevronIcon(isOpen)}>
            <Icon
              path={ComponentIcons.CHEVRON_DOWN}
              size={1}
            />
          </Box>
        }
      >
        Filter
      </Button>

      {isOpen && (
        <Box sx={styles.dropdown}>
          <CardLayout variant="grey" sx={styles.dropdownContent}>
            {/* Sector Section */}
            <Box sx={styles.section}>
              <Typography variant="body2" sx={styles.sectionTitle}>
                Sector
              </Typography>
              <Box sx={styles.optionsGrid}>
                {sectorsToDisplay.map((sector) => (
                  <Box key={sector} sx={styles.optionItem}>
                    <Checkbox
                      checked={selectedFilters.sectors.includes(sector)}
                      onChange={() => handleSectorToggle(sector)}
                      sx={styles.checkbox}
                      size="small"
                    />
                    <Typography variant="body2" sx={styles.optionLabel}>
                      {sector}
                    </Typography>
                  </Box>
                ))}
                {sectorsToDisplay.length === 0 && (
                  <Typography variant="body2" sx={styles.optionLabel}>
                    No sectors in selected scope
                  </Typography>
                )}
              </Box>
            </Box>

            {/* Divider */}
            <Box sx={styles.divider} />

            {/* Sentiment Section */}
            <Box sx={styles.section}>
              <Typography variant="body2" sx={styles.sectionTitle}>
                Sentiment
              </Typography>
              <Box sx={styles.optionsGrid}>
                {FILTER_SENTIMENTS.map((sentiment) => (
                  <Box key={sentiment} sx={styles.optionItem}>
                    <Checkbox
                      checked={selectedFilters.sentiments.includes(sentiment)}
                      onChange={() => handleSentimentToggle(sentiment)}
                      sx={styles.checkbox}
                      size="small"
                    />
                    <Typography variant="body2" sx={styles.optionLabel}>
                      {sentiment}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>

            {/* Divider */}
            <Box sx={styles.divider} />

            {/* Market Cap Section */}
            {/* <Box sx={styles.section}>
              <Typography variant="body2" sx={styles.sectionTitle}>
                Market Cap
              </Typography>
              <Box sx={styles.optionsGrid}>
                {FILTER_MARKET_CAPS.map((marketCap) => (
                  <Box key={marketCap} sx={styles.optionItem}>
                    <Checkbox
                      checked={selectedFilters.marketCaps.includes(marketCap)}
                      onChange={() => handleMarketCapToggle(marketCap)}
                      sx={styles.checkbox}
                      size="small"
                    />
                    <Typography variant="body2" sx={styles.optionLabel}>
                      {marketCap}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box> */}

            {/* Reset Button */}
            <Box sx={styles.resetContainer}>
              <Button onClick={handleReset} sx={styles.resetButton}>
                Reset
              </Button>
            </Box>
          </CardLayout>
        </Box>
      )}
    </Box>
  );
};

export default FilterStocks;
