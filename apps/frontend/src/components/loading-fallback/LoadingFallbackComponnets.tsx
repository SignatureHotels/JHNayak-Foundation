import { Box, CircularProgress, CircularProgressProps } from '@mui/material';
import { useLoadingFallbackComponentsStyles } from './LoadingFallbackComponnets.styles';

interface LoadingFallbackComponentsProps {
  minHeight?: string | number;
  size?: CircularProgressProps['size'];
}

/**
 * Common loading fallback component for individual components
 * Use this for component-level lazy loading (smaller, inline loaders)
 */
const LoadingFallbackComponents = ({
  minHeight = '200px',
  size = 'medium',
}: LoadingFallbackComponentsProps = {}) => {
  const styles = useLoadingFallbackComponentsStyles();

  return (
    <Box sx={styles.container(minHeight)}>
      <CircularProgress size={size} />
    </Box>
  );
};

export default LoadingFallbackComponents;
