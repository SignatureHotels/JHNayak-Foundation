import { Box } from '@mui/material';
import Navbar from '../components/navbar/Navbar';
import { Outlet } from 'react-router';

export const AppLayout = () => {
  return (
    <Box>
      <Navbar />
      <Outlet />
    </Box>
  );
};
