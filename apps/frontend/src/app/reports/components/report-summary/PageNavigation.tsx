import { Box, Typography, Button, useTheme } from '@mui/material';
import { alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

interface PageNavigationProps {
  currentPage: number;
  totalPages: number;
  onPreviousPage: () => void;
  onNextPage: () => void;
}

const usePageNavigationStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    separator: {
      width: '1px',
      height: '20px',
      backgroundColor: COMPONENT_COLORS.BORDER_DEFAULT,
      ...commonStyles.mx(1),
    },
    pageButton: {
      minWidth: '28px',
      height: '28px',
      ...commonStyles.paddingX(0.75),
      ...commonStyles.paddingY(0.5),
      backgroundColor: alpha(themeColors.white, 0.1),
      color: themeColors.white,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight,
      ...commonStyles.borderRadius(0.5),
      border: 'none',
      cursor: 'pointer',
      '&:hover:not(:disabled)': {
        backgroundColor: alpha(themeColors.white, 0.15),
      },
      '&:disabled': {
        opacity: 0.5,
        cursor: 'not-allowed',
      },
    },
    pageText: {
      color: themeColors.white,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight,
      ...commonStyles.mx(0.5),
    },
  };
};

const PageNavigation = ({
  currentPage,
  totalPages,
  onPreviousPage,
  onNextPage,
}: PageNavigationProps) => {
  const styles = usePageNavigationStyles();

  return (
    <Box sx={styles.container}>
      <Box sx={styles.separator} />
      <Button
        sx={styles.pageButton}
        onClick={onPreviousPage}
        disabled={currentPage <= 1}
      >
        {currentPage}
      </Button>
      <Typography sx={styles.pageText}>/ {totalPages}</Typography>
      <Button
        sx={styles.pageButton}
        onClick={onNextPage}
        disabled={currentPage >= totalPages}
      >
        →
      </Button>
      <Box sx={styles.separator} />
    </Box>
  );
};

export default PageNavigation;

