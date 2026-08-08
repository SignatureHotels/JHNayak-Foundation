import { useState } from 'react';
import { Box, Typography, Avatar, Menu, MenuItem, ListItemIcon } from '@mui/material';
import Icon from '@mdi/react';
import { mdiChevronDown, mdiLogout } from '@mdi/js';
import { themeColors } from '../../theme/palette';
import { useNavbarStyles } from './Navbar.styles';
import CommonContainer from '../common-container/CommonContainer';
import { FadeWrapper } from '../fade-wrapper';

import { useNavigate } from 'react-router';
import { useLogout, useProfile } from '../../api-hooks/auth/useAuth';

const Navbar = () => {
  const styles = useNavbarStyles();
  const navigate = useNavigate();

  const logout = useLogout();
  const { data: user } = useProfile();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <FadeWrapper>
      <Box sx={styles.root}>
        <CommonContainer hFull>
          <Box sx={styles.navbarFlex}>
            <Box>
              <img src={import.meta.env.VITE_APP_LOGO} alt="logo" style={styles.logo} />
            </Box>

            <Box sx={styles.rightSection}>
              <Box sx={styles.profileSection} onClick={handleClick}>
                <Avatar
                  src="/assets/profile-placeholder.png"
                  alt="User 1"
                  sx={styles.avatar}
                />
                <Box sx={styles.userInfo}>
                  <Typography variant="subtitle1" sx={styles.userName}>
                    {user?.first_name || 'User'}
                  </Typography>
                </Box>
                <Icon
                  path={mdiChevronDown}
                  size={1}
                  color={themeColors.white}
                  style={open ? { transform: 'rotate(180deg)' } : {}}
                />
              </Box>

              {/* Dropdown Menu */}
              <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                onClick={handleClose}
                PaperProps={{
                  sx: styles.menuPaper,
                }}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              >
                <MenuItem sx={styles.menuItem} onClick={handleLogout}>
                  <ListItemIcon>
                    <Icon path={mdiLogout} size={0.8} color={themeColors.red} />
                  </ListItemIcon>
                  <Typography color="error">Logout</Typography>
                </MenuItem>
              </Menu>
            </Box>
          </Box>
        </CommonContainer>
      </Box>
    </FadeWrapper>
  );
};

export default Navbar;
