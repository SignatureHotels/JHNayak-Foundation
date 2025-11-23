import { useState } from 'react';
import { Button, Menu, MenuItem, Box, useTheme, alpha } from '@mui/material';
import Icon from '@mdi/react';
import { SearchField } from '../../../../components/search-field';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { ComponentIcons } from '../../utils/constants';

interface CountryDropdownProps {
  countries?: string[];
  defaultCountry?: string;
}

const defaultCountries = ['USA', 'Japan', 'China', 'South Korea'];

const useCountryDropdownStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    button: {
      backgroundColor: themeColors.black,
      color: themeColors.white,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      textTransform: 'none' as const,
      minWidth: '100px',
      '&:hover': {
        backgroundColor: themeColors.black,
        border: `1px solid ${alpha(themeColors.white, 0.2)}`,
      },
      '& .MuiSvgIcon-root': {
        color: themeColors.white,
        fontSize: theme.typography.h5.fontSize,
      },
    },
    menu: {
      '& .MuiPaper-root': {
        backgroundColor: themeColors.black,
        ...commonStyles.borderRadius(1),
        border: `1px solid ${alpha(themeColors.white, 0.1)}`,
        boxShadow: 'none',
        ...commonStyles.mt(0.5),
        minWidth: '220px',
        ...commonStyles.paddingY(0.5),
        ...commonStyles.paddingX(0),
      },
      '& .MuiList-root': {
        backgroundColor: themeColors.black,
        ...commonStyles.paddingY(0.5),
        ...commonStyles.paddingX(0.75),
      },
    },
    searchContainer: {
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(1),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    menuItem: {
      color: themeColors.white,
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(1),
      ...commonStyles.my(0.25),
      ...commonStyles.mx(0.5),
      ...commonStyles.borderRadius(0.5),
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.05),
      },
      '&.MuiMenuItem-root': {
        '&::before': {
          display: 'none',
        },
      },
    },
  };
};

const CountryDropdown = ({
  countries = defaultCountries,
  defaultCountry = 'Country',
}: CountryDropdownProps) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedCountry, setSelectedCountry] =
    useState<string>(defaultCountry);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const open = Boolean(anchorEl);
  const styles = useCountryDropdownStyles();

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setSearchQuery('');
  };

  const handleSelect = (country: string) => {
    setSelectedCountry(country);
    handleClose();
  };

  const filteredCountries = countries.filter((country) =>
    country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <Button
        endIcon={<Icon path={ComponentIcons.CHEVRON_DOWN} size={1} />}
        sx={styles.button}
        onClick={handleClick}
      >
        {selectedCountry}
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        sx={styles.menu}
        elevation={0}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
      >
        <Box sx={styles.searchContainer}>
          <SearchField
            placeholder="Search Stock"
            value={searchQuery}
            onChange={setSearchQuery}
          />
        </Box>
        {filteredCountries.map((country) => (
          <MenuItem
            key={country}
            onClick={() => handleSelect(country)}
            sx={styles.menuItem}
          >
            {country}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default CountryDropdown;
