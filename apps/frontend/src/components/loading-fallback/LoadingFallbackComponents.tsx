import { Box, CircularProgress, CircularProgressProps } from '@mui/material';
import { useLoadingFallbackComponentsStyles } from './LoadingFallbackComponents.styles';

interface LoadingFallbackComponentsProps {
  minHeight?: string | number;
  size?: CircularProgressProps['size'];
}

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
