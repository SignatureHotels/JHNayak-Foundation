import { useState } from 'react';
import { Button, Menu, MenuItem, Box, useTheme } from '@mui/material';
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
      backgroundColor: themeColors.grey2,
      color: '#FFFFFF',
      borderRadius: theme.spacing(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      border: `1px solid rgba(255, 255, 255, 0.1)`,
      textTransform: 'none' as const,
      minWidth: '100px',
      '&:hover': {
        backgroundColor: themeColors.grey2,
        border: `1px solid rgba(255, 255, 255, 0.2)`,
      },
      '& .MuiSvgIcon-root': {
        color: '#FFFFFF',
        fontSize: '18px',
      },
    },
    menu: {
      '& .MuiPaper-root': {
        backgroundColor: themeColors.grey2,
        borderRadius: theme.spacing(1),
        border: `1px solid rgba(255, 255, 255, 0.1)`,
        marginTop: theme.spacing(0.5),
        minWidth: '220px',
        ...commonStyles.paddingY(0.5),
        paddingLeft: 0,
        paddingRight: 0,
      },
      '& .MuiList-root': {
        padding: theme.spacing(0.5, 0.75),
      },
    },
    searchContainer: {
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(1),
      borderBottom: `1px solid rgba(255, 255, 255, 0.1)`,
    },
    menuItem: {
      color: '#FFFFFF',
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(1),
      margin: theme.spacing(0.25, 0.5),
      borderRadius: theme.spacing(0.5),
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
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
