import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import { Button } from '@mui/material';
import { themeColors } from '../../theme/palette';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: themeColors.black,
        color: themeColors.white,
        padding: 4,
      }}
    >
      <Typography variant="h1" sx={{ fontSize: '72px', fontWeight: 700, marginBottom: 2 }}>
        404
      </Typography>
      <Typography variant="h4" sx={{ marginBottom: 2 }}>
        Page Not Found
      </Typography>
      <Typography variant="body1" sx={{ marginBottom: 4, opacity: 0.7 }}>
        The page you are looking for does not exist.
      </Typography>
      <Button
        variant="contained"
        onClick={() => navigate('/portfolio')}
        sx={{
          backgroundColor: themeColors.lightBlue,
          color: themeColors.white,
          '&:hover': {
            backgroundColor: themeColors.lightBlue,
            opacity: 0.9,
          },
        }}
      >
        Go to Portfolio
      </Button>
    </Box>
  );
};

export default NotFoundPage;

