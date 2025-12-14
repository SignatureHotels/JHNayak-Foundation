import {
  Box,
  CircularProgress,
  CircularProgressProps,
  useTheme,
} from '@mui/material';
import { useLoadingFallbackComponentsStyles } from './LoadingFallbackComponents.styles';

interface LoadingFallbackComponentsProps {
  minHeight?: string | number;
  size?: CircularProgressProps['size'];
}

const LoadingFallbackComponents = ({
  minHeight,
  size = '40px',
}: LoadingFallbackComponentsProps = {}) => {
  const theme = useTheme();
  const styles = useLoadingFallbackComponentsStyles();
  const defaultMinHeight = minHeight ?? theme.spacing(25); // 200px

  return (
    <Box sx={styles.container(defaultMinHeight)}>
      <CircularProgress size={size} />
    </Box>
  );
};

export default LoadingFallbackComponents;
