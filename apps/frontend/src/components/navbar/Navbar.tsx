import { useState, useMemo } from 'react';
import { Box, Typography, Avatar, IconButton, Badge, Menu, MenuItem, Divider, ListItemIcon } from '@mui/material';
import Icon from '@mdi/react';
import { mdiBell, mdiChevronDown, mdiAccountCogOutline, mdiLogout } from '@mdi/js';
import { themeColors } from '../../theme/palette';
import { useNavbarStyles } from './Navbar.styles';
import CommonContainer from '../common-container/CommonContainer';
import { FadeWrapper } from '../fade-wrapper';

import { useNavigate } from 'react-router';
import { useLogout, useProfile } from '../../api-hooks/auth/useAuth';
import { useUserAlerts } from '../../api-hooks/portfolio/useUserPortfolioData';
import { useAuthState } from '../../providers/AuthProvider';
import { getSafeDate } from '../../utils/formater/formatDate';
import { isToday } from 'date-fns';

const Navbar = () => {
  const styles = useNavbarStyles();
  const navigate = useNavigate();

  const logout = useLogout();
  const { data: user } = useProfile();
  const { isAuthenticated, isBootstrapping } = useAuthState();
  const shouldFetchAlerts =
    !isBootstrapping && isAuthenticated && Boolean(user?.user_id);

  // Fetch aggregated alerts for the entire user (across all portfolios)
  // The backend handles unique de-duplication across portfolios for us
  const { data: alerts } = useUserAlerts(undefined, 100, false, {
    enabled: shouldFetchAlerts,
  });

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  // Calculate alerts count for today (local time aware)
  const alertCount = useMemo(() => {
    if (!alerts?.pages) return 0;

    return alerts.pages
      .flatMap(page => page.data || [])
      .filter(alert => {
        const alertDate = alert.alert_date || alert.created_at;
        if (!alertDate) return false;

        try {
          const dateObj = getSafeDate(alertDate);
          return isToday(dateObj);
        } catch (e) {
          return false;
        }
      }).length;
  }, [alerts]);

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
              {/* Notifications */}
              <IconButton sx={styles.iconButton}>
                <Badge
                  badgeContent={alertCount}
                  color="error"
                  showZero
                  sx={styles.badge}
                >
                  <Icon path={mdiBell} size={1} color={themeColors.white} />
                </Badge>
              </IconButton>

              {/* Divider */}
              <Box sx={styles.divider} />

              {/* User Profile */}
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
                <MenuItem sx={styles.menuItem} onClick={() => navigate('/settings')}>
                  <ListItemIcon>
                    <Icon path={mdiAccountCogOutline} size={0.8} color={themeColors.white} />
                  </ListItemIcon>
                  Profile Settings
                </MenuItem>
                <Divider sx={styles.menuDivider} />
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
