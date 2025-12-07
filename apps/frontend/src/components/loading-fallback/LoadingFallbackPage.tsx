import { Box, CircularProgress, CircularProgressProps, useTheme } from '@mui/material';
import { useLoadingFallbackPageStyles } from './LoadingFallbackPage.styles';

interface LoadingFallbackPageProps {
  minHeight?: string | number;
  size?: CircularProgressProps['size'];
}

const LoadingFallbackPage = ({
  minHeight,
  size = 'large',
}: LoadingFallbackPageProps = {}) => {
  const theme = useTheme();
  const styles = useLoadingFallbackPageStyles();
  const defaultMinHeight = minHeight ?? theme.spacing(50); // 400px

  return (
    <Box sx={styles.container(defaultMinHeight)}>
      <CircularProgress size={size} />
    </Box>
  );
};

export default LoadingFallbackPage;
