import { Box } from '@mui/material';
import NavigationTab from '../components/navigation-tab/NavigationTab';
import Footer from '../components/footer/Footer';
import { Outlet, useLocation } from 'react-router';
import { themeColors } from '../theme/palette';
import { useEffect } from 'react';

const HEADER_HEIGHT = 72;

const useAppLayoutStyles = () => {
  return {
    root: {
      display: 'flex',
      flexDirection: 'column' as const,
      minHeight: '100vh',
      width: '100%',
      maxWidth: '100%',
      overflowX: 'clip' as const,
      backgroundColor: themeColors.pageBackground,
    },
    navigationTab: {
      position: 'fixed' as const,
      top: 0,
      left: 0,
      right: 0,
      zIndex: 1200,
      width: '100%',
      maxWidth: '100%',
      overflow: 'visible',
    },
    content: {
      marginTop: `${HEADER_HEIGHT}px`,
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box' as const,
      overflowX: 'clip' as const,
      flex: 1,
      minWidth: 0,
      backgroundColor: themeColors.pageBackground,
    },
  };
};

export const AppLayout = () => {
  const styles = useAppLayoutStyles();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <Box sx={styles.root}>
      <Box sx={styles.navigationTab}>
        <NavigationTab />
      </Box>
      <Box component="main" sx={styles.content}>
        <Outlet />
      </Box>
      <Footer />
    </Box>
  );
};
