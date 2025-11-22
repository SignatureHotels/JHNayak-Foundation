import { Box, CircularProgress, CircularProgressProps } from '@mui/material';
import { useLoadingFallbackPageStyles } from './LoadingFallbackPage.styles';

interface LoadingFallbackPageProps {
  minHeight?: string | number;
  size?: CircularProgressProps['size'];
}

const LoadingFallbackPage = ({
  minHeight = '400px',
  size = 'large',
}: LoadingFallbackPageProps = {}) => {
  const styles = useLoadingFallbackPageStyles();

  return (
    <Box sx={styles.container(minHeight)}>
      <CircularProgress size={size} />
    </Box>
  );
};

export default LoadingFallbackPage;
