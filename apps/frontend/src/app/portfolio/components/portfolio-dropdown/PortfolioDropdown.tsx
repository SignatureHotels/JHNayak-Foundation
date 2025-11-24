import { useState } from 'react';
import { Button, Menu, MenuItem, Box } from '@mui/material';
import Icon from '@mdi/react';
import { ComponentIcons } from '../../utils/constants';
import { usePortfolioDropdownStyles } from './PortfolioDropdown.styles';

const portfolios = ['Portfolio 1', 'Portfolio 2', 'Portfolio 3'];

const PortfolioDropdown = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedPortfolio, setSelectedPortfolio] =
    useState<string>('Portfolio 1');
  const open = Boolean(anchorEl);
  const styles = usePortfolioDropdownStyles();

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelect = (portfolio: string) => {
    setSelectedPortfolio(portfolio);
    handleClose();
  };

  return (
    <>
      <Button
        endIcon={<Icon path={ComponentIcons.CHEVRON_DOWN} size={1} />}
        sx={styles.button}
        onClick={handleClick}
      >
        {selectedPortfolio}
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
        {portfolios.map((portfolio) => {
          const isSelected = selectedPortfolio === portfolio;
          return (
            <MenuItem
              key={portfolio}
              onClick={() => handleSelect(portfolio)}
              sx={styles.menuItem(isSelected)}
            >
              <Box sx={styles.menuItemContent}>
                {portfolio}
                {isSelected && (
                  <Box sx={styles.checkIcon}>
                    <Icon path={ComponentIcons.CHECK} size={1} />
                  </Box>
                )}
              </Box>
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
};

export default PortfolioDropdown;
