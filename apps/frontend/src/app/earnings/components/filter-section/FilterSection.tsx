import { useState, useRef } from 'react';
import {
  Box,
  Button,
  Menu,
  MenuItem,
  IconButton,
  useTheme,
  alpha,
} from '@mui/material';
import Icon from '@mdi/react';
import { SearchField } from '../../../../components/search-field';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format } from 'date-fns';
import { FilterState } from '../../utils/types';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
  COUNTRIES,
  MARKET_CAPS,
} from '../../utils/constants';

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

const useFilterSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
      ...commonStyles.mb(3),
    },
    leftSection: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    navButton: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      color: themeColors.white,
      ...commonStyles.borderRadius(0.5),
      ...commonStyles.padding(0.75),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      minWidth: 'auto',
      width: theme.spacing(4),
      height: theme.spacing(4),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey2),
        border: `1px solid ${alpha(themeColors.white, 0.2)}`,
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    dateButton: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      color: themeColors.white,
      ...commonStyles.borderRadius(0.5),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      textTransform: 'none' as const,
      minWidth: 'auto',
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey2),
        border: `1px solid ${alpha(themeColors.white, 0.2)}`,
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    datePickerPopper: {
      zIndex: 1300,
      '& .MuiPaper-root': {
        ...commonStyles.backgroundColor(themeColors.grey2),
        border: `1px solid ${alpha(themeColors.white, 0.1)}`,
        ...commonStyles.borderRadius(1.5),
        ...commonStyles.padding(2),
        boxShadow: `0px 8px 24px ${alpha(themeColors.black, 0.4)}`,
      },
      '& .MuiPickersCalendarHeader-root': {
        color: themeColors.white,
        ...commonStyles.paddingY(1),
        ...commonStyles.mb(1),
        '& .MuiPickersCalendarHeader-label': {
          color: themeColors.white,
          fontWeight: theme.typography.h6.fontWeight,
        },
        '& .MuiIconButton-root': {
          color: themeColors.white,
          '&:hover': {
            ...commonStyles.backgroundColor(alpha(themeColors.white, 0.1)),
          },
        },
      },
      '& .MuiDayCalendar-header': {
        '& .MuiDayCalendar-weekDayLabel': {
          color: alpha(themeColors.white, 0.6),
          fontWeight: theme.typography.body1.fontWeight,
        },
      },
      '& .MuiDayCalendar-weekContainer': {
        '& .MuiButtonBase-root': {
          color: themeColors.white,
          ...commonStyles.borderRadius(0.5),
          '&:hover': {
            ...commonStyles.backgroundColor(alpha(themeColors.white, 0.1)),
          },
          '&.Mui-selected': {
            ...commonStyles.backgroundColor(alpha(themeColors.lightBlue, 0.3)),
            color: themeColors.white,
            fontWeight: theme.typography.h6.fontWeight,
            '&:hover': {
              ...commonStyles.backgroundColor(alpha(themeColors.lightBlue, 0.4)),
            },
            '&:focus': {
              ...commonStyles.backgroundColor(alpha(themeColors.lightBlue, 0.3)),
            },
          },
          '&.Mui-disabled': {
            color: alpha(themeColors.white, 0.2),
          },
        },
      },
      '& .MuiPickersArrowSwitcher-root': {
        '& .MuiIconButton-root': {
          color: themeColors.white,
          '&:hover': {
            ...commonStyles.backgroundColor(alpha(themeColors.white, 0.1)),
          },
        },
      },
    },
    rightSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    searchContainer: {
      flex: 1,
      maxWidth: '300px',
    },
    dropdownButton: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      color: themeColors.white,
      ...commonStyles.borderRadius(0.5),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      textTransform: 'none' as const,
      minWidth: 'auto',
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey2),
        border: `1px solid ${alpha(themeColors.white, 0.2)}`,
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    menu: {
      '& .MuiPaper-root': {
        ...commonStyles.backgroundColor(themeColors.grey2),
        border: `1px solid ${alpha(themeColors.white, 0.1)}`,
        ...commonStyles.borderRadius(0.5),
        ...commonStyles.mt(0.5),
      },
      '& .MuiList-root': {
        ...commonStyles.padding(0.5),
      },
    },
    menuItem: {
      color: themeColors.white,
      ...commonStyles.borderRadius(0.5),
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(1),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
    },
    hiddenTextField: {
      display: 'none',
    },
  };
};

const DateNavigation = ({ startDate, onDateChange }: DateNavigationProps) => {
  const styles = useFilterSectionStyles();
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const dateButtonRef = useRef<HTMLButtonElement>(null);

  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 6);

  const formatDateRange = (start: Date, end: Date) => {
    const startFormatted = format(start, 'MMM d');
    const endFormatted = format(end, 'MMM d');
    return `${COMPONENT_LABELS.EARNINGS_THIS_WEEK} ${startFormatted} - ${endFormatted}`;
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
        {formatDateRange(startDate, endDate)}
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
