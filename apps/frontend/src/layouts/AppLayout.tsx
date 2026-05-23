import { Box } from '@mui/material';
import { useLocation } from 'react-router';
import Navbar from '../components/navbar/Navbar';
import NavigationTab from '../components/navigation-tab/NavigationTab';
import SideBar from '../components/sidebar/SideBar';
import { SidebarProvider, useSidebar } from '../components/sidebar/SidebarContext';
import Footer from '../components/footer/Footer';
import { Outlet } from 'react-router';
import { NavigationSyncProvider } from '../context/NavigationSyncContext';

const useAppLayoutStyles = () => {
  return {
    navbar: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 1000,
      width: '100%',
    },
    navigationTab: {
      position: 'fixed',
      top: '64px',
      left: 0,
      right: 0,
      zIndex: 999,
      width: '100%',
    },
    content: (sidebarWidth: number) => ({
      marginTop: '144px',
      marginLeft: `${sidebarWidth}px`,
      width: sidebarWidth > 0 ? `calc(100% - ${sidebarWidth}px)` : '100%',
      minWidth: sidebarWidth > 0 ? `calc(100% - ${sidebarWidth}px)` : '100%',
      maxWidth: sidebarWidth > 0 ? `calc(100% - ${sidebarWidth}px)` : '100%',
      transition: 'margin-left 0.3s ease, width 0.3s ease',
      boxSizing: 'border-box' as const,
      overflowX: 'hidden' as const,
    }),
  };
};

const AppLayoutContent = () => {
  const styles = useAppLayoutStyles();
  const location = useLocation();
  const isStockAnalysis = location.pathname.startsWith('/stock-analysis');
  const { sidebarWidth } = useSidebar();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Box sx={styles.navbar}>
        <Navbar />
      </Box>
      <Box sx={styles.navigationTab}>
        <NavigationTab />
      </Box>
      {isStockAnalysis && <SideBar />}
      <Box sx={{ ...styles.content(isStockAnalysis ? sidebarWidth : 0), flex: 1 }}>
        <Outlet />
      </Box>
      <Footer />
    </Box>
  );
};

export const AppLayout = () => {
  return (
    <SidebarProvider>
      <NavigationSyncProvider>
        <AppLayoutContent />
      </NavigationSyncProvider>
    </SidebarProvider>
  );
};
