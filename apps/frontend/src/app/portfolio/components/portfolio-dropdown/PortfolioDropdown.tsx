import { useState } from 'react';
import { Button, Menu, MenuItem, Box, useTheme, alpha } from '@mui/material';
import Icon from '@mdi/react';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { ComponentIcons } from '../../utils/constants';

const portfolios = ['Portfolio 1', 'Portfolio 2', 'Portfolio 3'];

const usePortfolioDropdownStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    button: {
      backgroundColor: themeColors.black,
      color: themeColors.white,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      textTransform: 'none' as const,
      minWidth: '120px',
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
    menuItem: (isSelected: boolean) => ({
      color: themeColors.white,
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(1.5),
      ...commonStyles.my(0.25),
      ...commonStyles.mx(0.5),
      ...commonStyles.borderRadius(0.5),
      backgroundColor: isSelected
        ? alpha(themeColors.white, 0.08)
        : 'transparent',
      '&:hover': {
        backgroundColor: isSelected
          ? alpha(themeColors.white, 0.12)
          : alpha(themeColors.white, 0.05),
      },
      '&.MuiMenuItem-root': {
        '&::before': {
          display: 'none',
        },
      },
    }),
    menuItemContent: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    checkIcon: {
      marginLeft: 'auto',
    },
  };
};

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
