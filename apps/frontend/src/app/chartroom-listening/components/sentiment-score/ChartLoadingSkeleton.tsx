import { Box, Typography, alpha, useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { useSentimentChartStyles } from './SentimentScore.styles';

interface ChartLoadingSkeletonProps {
  isAnimating: boolean;
}

const ChartLoadingSkeleton = ({ isAnimating }: ChartLoadingSkeletonProps) => {
  const styles = useSentimentChartStyles();
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  if (!isAnimating) {
    return null;
  }

  return (
    <Box sx={styles.container}>
      <Box
        sx={{
          ...styles.chartContainer,
          position: 'relative',
          minHeight: '400px',
          ...commonStyles.flexAlignCenter,
          justifyContent: 'center',
        }}
      >
        {/* Animation preview skeleton */}
        <Box
          sx={{
            width: '100%',
            height: '300px',
            position: 'relative',
            overflow: 'hidden',
            ...commonStyles.borderRadius(1),
            backgroundColor: alpha(themeColors.black, 0.5),
          }}
        >
          {/* Animated loading line */}
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: 0,
              right: 0,
              height: '2px',
              backgroundColor: themeColors.lightBlue,
              transform: 'translateY(-50%)',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                height: '100%',
                width: '100%',
                background: `linear-gradient(90deg, transparent, ${alpha(
                  themeColors.lightBlue,
                  0.8
                )}, transparent)`,
                animation: 'loadingLine 2s ease-in-out infinite',
              },
            }}
          />

          <Typography
            variant="body2"
            sx={{
              ...styles.loadingText,
              position: 'absolute',
              bottom: theme.spacing(2),
              left: '50%',
              transform: 'translateX(-50%)',
              animation: 'pulse 1.5s ease-in-out infinite',
            }}
          >
            Loading chart data...
          </Typography>
        </Box>

        {/* Add CSS animations for skeleton */}
        <style>{`
          @keyframes loadingLine {
            0% {
              transform: translateX(-100%);
            }
            100% {
              transform: translateX(100%);
            }
          }
          
          @keyframes pulse {
            0%, 100% {
              opacity: 0.5;
            }
            50% {
              opacity: 1;
            }
          }
        `}</style>
      </Box>
    </Box>
  );
};

export default ChartLoadingSkeleton;
