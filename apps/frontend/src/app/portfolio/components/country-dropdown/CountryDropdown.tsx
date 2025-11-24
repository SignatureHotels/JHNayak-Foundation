import { useState } from 'react';
import { Button, Menu, MenuItem, Box } from '@mui/material';
import Icon from '@mdi/react';
import { SearchField } from '../../../../components/search-field';
import { ComponentIcons } from '../../utils/constants';
import { useCountryDropdownStyles } from './CountryDropdown.styles';

interface CountryDropdownProps {
  countries?: string[];
  defaultCountry?: string;
}

const defaultCountries = ['USA', 'Japan', 'China', 'South Korea'];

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
