import { useState } from 'react';
import { Button, Menu, MenuItem, useTheme, alpha } from '@mui/material';
import Icon from '@mdi/react';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { ComponentIcons } from '../../utils/constants';

interface CurrencyDropdownProps {
  currencies?: string[];
  defaultCurrency?: string;
}

const defaultCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CNY'];

const useCurrencyDropdownStyles = () => {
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
        minWidth: '200px',
        ...commonStyles.paddingY(0.5),
        ...commonStyles.paddingX(0),
      },
      '& .MuiList-root': {
        backgroundColor: themeColors.black,
        ...commonStyles.paddingY(0.5),
        ...commonStyles.paddingX(0.75),
      },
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

