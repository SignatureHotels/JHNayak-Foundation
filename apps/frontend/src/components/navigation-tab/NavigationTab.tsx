import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Collapse,
  IconButton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import Icon from '@mdi/react';
import { mdiClose, mdiEarth, mdiMagnify, mdiMenu } from '@mdi/js';
import { useLocation, useNavigate } from 'react-router';
import CommonContainer from '../common-container/CommonContainer';
import { themeColors } from '../../theme/palette';
import { useAuthState } from '../../providers/AuthProvider';
import { useNavigationTabStyles } from './NavigationTab.styles';

const routes = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About' },
  { path: '/programs', label: 'Programs' },
  { path: '/impact', label: 'Impact' },
  { path: '/stories', label: 'Stories' },
  { path: '/get-involved', label: 'Get Involved' },
  { path: '/contact', label: 'Contact' },
];

const NavigationTab = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const styles = useNavigationTabStyles();
  const theme = useTheme();
  const { isAuthenticated } = useAuthState();
  // Treat anything below `md` (900px) as mobile/tablet with hamburger
  const isMobile = useMediaQuery(theme.breakpoints.down('md'), {
    noSsr: true,
  });
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isMobile) {
      setMenuOpen(false);
    }
  }, [isMobile]);

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return (
      location.pathname === path || location.pathname.startsWith(`${path}/`)
    );
  };

  const closeMenu = () => setMenuOpen(false);

  const handleNavigate = (path: string) => {
    closeMenu();
    navigate(path);
  };

  return (
    <Box component="header" sx={styles.root}>
      <CommonContainer hFull overflowVisible>
        <Box sx={styles.flexContainer}>
          <Typography
            component="button"
            onClick={() => handleNavigate('/')}
            sx={styles.brand}
          >
            JH Nayak Foundation
          </Typography>

          {!isMobile && (
            <>
              <Box component="nav" sx={styles.desktopNav} aria-label="Primary">
                {routes.map((route) => {
                  const active = isActive(route.path);

                  return (
                    <Button
                      key={route.path}
                      onClick={() => handleNavigate(route.path)}
                      aria-current={active ? 'page' : undefined}
                      sx={{
                        ...styles.tabButton,
                        ...(active
                          ? styles.activeTabButton
                          : styles.inactiveTabButton),
                      }}
                    >
                      {route.label}
                    </Button>
                  );
                })}
              </Box>

              <Box sx={styles.desktopActions}>
                <IconButton
                  aria-label="Language"
                  sx={styles.iconButton}
                  size="small"
                >
                  <Icon
                    path={mdiEarth}
                    size={0.9}
                    color={themeColors.neutralMid}
                  />
                </IconButton>
                <IconButton
                  aria-label="Search"
                  sx={styles.iconButton}
                  size="small"
                >
                  <Icon
                    path={mdiMagnify}
                    size={0.9}
                    color={themeColors.neutralMid}
                  />
                </IconButton>
                {!isAuthenticated && (
                  <Button
                    sx={styles.teamLoginButton}
                    onClick={() => handleNavigate('/login')}
                  >
                    Team Login
                  </Button>
                )}
                <Button
                  sx={styles.donateButton}
                  onClick={() => handleNavigate('/get-involved/donate')}
                >
                  Donate Now
                </Button>
              </Box>
            </>
          )}

          {isMobile && (
            <IconButton
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              sx={styles.menuButton}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <Icon
                path={menuOpen ? mdiClose : mdiMenu}
                size={1.2}
                color={themeColors.neutral}
              />
            </IconButton>
          )}
        </Box>
      </CommonContainer>

      {isMobile && (
        <Collapse in={menuOpen} timeout={220} unmountOnExit>
          <Box
            id="mobile-navigation"
            component="nav"
            sx={styles.mobilePanel}
            aria-label="Mobile primary"
          >
            <CommonContainer>
              <Box sx={styles.mobileNav}>
                {routes.map((route) => {
                  const active = isActive(route.path);

                  return (
                    <Button
                      key={route.path}
                      fullWidth
                      onClick={() => handleNavigate(route.path)}
                      aria-current={active ? 'page' : undefined}
                      sx={{
                        ...styles.mobileLink,
                        ...(active ? styles.mobileLinkActive : {}),
                      }}
                    >
                      {route.label}
                    </Button>
                  );
                })}
                {!isAuthenticated && (
                  <Button
                    fullWidth
                    sx={styles.mobileTeamLogin}
                    onClick={() => handleNavigate('/login')}
                  >
                    Team Login
                  </Button>
                )}
                <Button
                  fullWidth
                  sx={styles.mobileDonate}
                  onClick={() => handleNavigate('/get-involved/donate')}
                >
                  Donate Now
                </Button>
              </Box>
            </CommonContainer>
          </Box>
        </Collapse>
      )}
    </Box>
  );
};

export default NavigationTab;
