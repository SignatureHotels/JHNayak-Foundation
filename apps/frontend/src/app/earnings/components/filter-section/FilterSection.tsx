import { useState, useRef } from 'react';
import { Box, Button, Menu, MenuItem, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import { SearchField } from '../../../../components/search-field';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { FilterState } from '../../utils/types';
import { formatDateRange } from '../../../../utils';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
  COUNTRIES,
  MARKET_CAPS,
} from '../../utils/constants';
import { useFilterSectionStyles } from './FilterSection.styles';

interface FilterSectionProps {
  filters: FilterState;
  onFiltersChange: (updates: Partial<FilterState>) => void;
}

interface DateNavigationProps {
  startDate: Date;
  onDateChange: (date: Date) => void;
}

interface FilterDropdownProps {
  label: string;
  value: string;
  options: readonly string[];
  onSelect: (value: string) => void;
}

const DateNavigation = ({ startDate, onDateChange }: DateNavigationProps) => {
  const styles = useFilterSectionStyles();
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const dateButtonRef = useRef<HTMLButtonElement>(null);

  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 6);

  const getDateRangeText = (start: Date, end: Date) => {
    const dateRange = formatDateRange(start, end, 'MMM d', ' - ');
    return `${COMPONENT_LABELS.EARNINGS_THIS_WEEK} ${dateRange}`;
  };

  const handlePreviousWeek = () => {
    const newDate = new Date(startDate);
    newDate.setDate(startDate.getDate() - 7);
    onDateChange(newDate);
  };

  const handleNextWeek = () => {
    const newDate = new Date(startDate);
    newDate.setDate(startDate.getDate() + 7);
    onDateChange(newDate);
  };

  return (
    <Box sx={styles.leftSection}>
      <IconButton sx={styles.navButton} onClick={handlePreviousWeek}>
        <Icon path={COMPONENT_ICONS.CHEVRON_LEFT} size={1} />
      </IconButton>
      <Button
        ref={dateButtonRef}
        sx={styles.dateButton}
        onClick={() => setDatePickerOpen(true)}
        startIcon={<Icon path={COMPONENT_ICONS.CALENDAR} size={1} />}
      >
        {getDateRangeText(startDate, endDate)}
      </Button>
      <DatePicker
        open={datePickerOpen}
        onClose={() => setDatePickerOpen(false)}
        value={startDate}
        onChange={(newValue: Date | null) => {
          if (newValue) {
            onDateChange(newValue);
            setDatePickerOpen(false);
          }
        }}
        slotProps={{
          textField: {
            sx: styles.hiddenTextField,
          },
          popper: {
            anchorEl: dateButtonRef.current,
            placement: 'bottom-start',
            sx: styles.datePickerPopper,
          },
        }}
      />
      <IconButton sx={styles.navButton} onClick={handleNextWeek}>
        <Icon path={COMPONENT_ICONS.CHEVRON_RIGHT} size={1} />
      </IconButton>
    </Box>
  );
};

const FilterDropdown = ({
  label,
  value,
  options,
  onSelect,
}: FilterDropdownProps) => {
  const styles = useFilterSectionStyles();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelect = (option: string) => {
    onSelect(option);
    handleClose();
  };

  return (
    <>
      <Button
        endIcon={<Icon path={COMPONENT_ICONS.CHEVRON_DOWN} size={1} />}
        sx={styles.dropdownButton}
        onClick={handleClick}
      >
        {value}
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        sx={styles.menu}
      >
        {options.map((option) => (
          <MenuItem
            key={option}
            onClick={() => handleSelect(option)}
            sx={styles.menuItem}
          >
            {option}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

const FilterSection = ({ filters, onFiltersChange }: FilterSectionProps) => {
  const styles = useFilterSectionStyles();

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={styles.container}>
        <DateNavigation
          startDate={filters.startDate}
          onDateChange={(date) => onFiltersChange({ startDate: date })}
        />
        <Box sx={styles.rightSection}>
          <Box sx={styles.searchContainer}>
            <SearchField
              placeholder={COMPONENT_LABELS.SEARCH_STOCKS_TICKER}
              value={filters.searchValue}
              onChange={(value) => onFiltersChange({ searchValue: value })}
            />
          </Box>
          <FilterDropdown
            label={COMPONENT_LABELS.COUNTRY}
            value={filters.selectedCountry}
            options={COUNTRIES}
            onSelect={(country) =>
              onFiltersChange({ selectedCountry: country })
            }
          />
          <FilterDropdown
            label={COMPONENT_LABELS.MARKET_CAP}
            value={filters.selectedMarketCap}
            options={MARKET_CAPS}
            onSelect={(marketCap) =>
              onFiltersChange({ selectedMarketCap: marketCap })
            }
          />
        </Box>
      </Box>
    </LocalizationProvider>
  );
};

export default FilterSection;
