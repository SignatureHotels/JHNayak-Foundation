import {
  Box,
  CircularProgress,
  CircularProgressProps,
  useTheme,
} from '@mui/material';
import { useLoadingFallbackComponentsStyles } from './LoadingFallbackComponents.styles';
import { FadeWrapper } from '../fade-wrapper';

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
    <FadeWrapper>
      <Box sx={styles.container(defaultMinHeight)}>
        <CircularProgress size={size} />
      </Box>
    </FadeWrapper>
  );
};

export default LoadingFallbackComponents;
