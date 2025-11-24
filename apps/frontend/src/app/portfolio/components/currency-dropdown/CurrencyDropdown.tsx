import { useState } from 'react';
import { Button, Menu, MenuItem } from '@mui/material';
import Icon from '@mdi/react';
import { ComponentIcons } from '../../utils/constants';
import { useCurrencyDropdownStyles } from './CurrencyDropdown.styles';

interface CurrencyDropdownProps {
  currencies?: string[];
  defaultCurrency?: string;
}

const defaultCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CNY'];

const CurrencyDropdown = ({
  currencies = defaultCurrencies,
  defaultCurrency = 'Currency',
}: CurrencyDropdownProps) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedCurrency, setSelectedCurrency] =
    useState<string>(defaultCurrency);
  const open = Boolean(anchorEl);
  const styles = useCurrencyDropdownStyles();

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelect = (currency: string) => {
    setSelectedCurrency(currency);
    handleClose();
  };

  return (
    <>
      <Button
        endIcon={<Icon path={ComponentIcons.CHEVRON_DOWN} size={1} />}
        sx={styles.button}
        onClick={handleClick}
      >
        {selectedCurrency}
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
        {currencies.map((currency) => (
          <MenuItem
            key={currency}
            onClick={() => handleSelect(currency)}
            sx={styles.menuItem}
          >
            {currency}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default CurrencyDropdown;

