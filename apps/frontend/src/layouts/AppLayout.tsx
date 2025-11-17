import { Box } from '@mui/material';
import Navbar from '../components/navbar/Navbar';
import NavigationTab from '../components/navigation-tab/NavigationTab';
import Footer from '../components/footer/Footer';
import { Outlet } from 'react-router';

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
    content: {
      marginTop: '144px',
    },
  };
};

export const AppLayout = () => {
  const styles = useAppLayoutStyles();
  return (
    <Box>
      <Box sx={styles.navbar}>
        <Navbar />
      </Box>
      <Box sx={styles.navigationTab}>
        <NavigationTab />
      </Box>
      <Box sx={styles.content}>
        <Outlet />
      </Box>
      <Footer />
    </Box>
  );
};
