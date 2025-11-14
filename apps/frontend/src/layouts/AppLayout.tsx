import { Box } from '@mui/material';
import Navbar from '../components/navbar/Navbar';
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
  };
};

export const AppLayout = () => {
  const styles = useAppLayoutStyles();
  return (
    <Box>
      <Box sx={styles.navbar}>
        <Navbar />
      </Box>
      <Box mt={8}>
        <Outlet />
      </Box>
    </Box>
  );
};
