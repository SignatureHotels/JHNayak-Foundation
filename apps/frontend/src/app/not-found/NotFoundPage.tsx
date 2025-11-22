import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import { Button } from '@mui/material';
import { useNotFoundPageStyles } from './NotFoundPage.styles';

const NotFoundPage = () => {
  const navigate = useNavigate();
  const styles = useNotFoundPageStyles();

  return (
    <Box sx={styles.container}>
      <Typography variant="h1" sx={styles.title}>
        404
      </Typography>
      <Typography variant="h4" sx={styles.subtitle}>
        Page Not Found
      </Typography>
      <Typography variant="body1" sx={styles.description}>
        The page you are looking for does not exist.
      </Typography>
      <Button
        variant="contained"
        onClick={() => navigate('/portfolio')}
        sx={styles.button}
      >
        Go to Portfolio
      </Button>
    </Box>
  );
};

export default NotFoundPage;
