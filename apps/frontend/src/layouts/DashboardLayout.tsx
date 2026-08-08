import { Box } from '@mui/material';
import { Navigate, Outlet } from 'react-router';
import DashboardHeader from '../components/dashboard-header/DashboardHeader';
import DashboardSidebar from '../app/dashboard/components/sidebar';
import { themeColors } from '../theme/palette';

const HEADER_HEIGHT = 72;

const useDashboardLayoutStyles = () => ({
  root: {
    display: 'flex',
    flexDirection: 'column' as const,
    minHeight: '100vh',
    width: '100%',
    maxWidth: '100%',
    overflowX: 'clip' as const,
    backgroundColor: themeColors.pageBackground,
  },
  header: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1200,
    width: '100%',
    maxWidth: '100%',
  },
  body: {
    marginTop: `${HEADER_HEIGHT}px`,
    display: 'flex',
    flexDirection: { xs: 'column', md: 'row' } as const,
    flex: 1,
    minHeight: 0,
    width: '100%',
  },
  content: {
    flex: 1,
    minWidth: 0,
    p: { xs: 2, sm: 3 },
    boxSizing: 'border-box' as const,
    backgroundColor: themeColors.pageBackground,
  },
});

/** Internal team shell: header + CMS sidebar + page editor outlet. */
export const DashboardLayout = () => {
  const styles = useDashboardLayoutStyles();

  return (
    <Box sx={styles.root}>
      <Box sx={styles.header}>
        <DashboardHeader />
      </Box>
      <Box sx={styles.body}>
        <DashboardSidebar />
        <Box component="main" sx={styles.content}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export const DashboardIndexRedirect = () => (
  <Navigate to="/dashboard/pages/home" replace />
);
