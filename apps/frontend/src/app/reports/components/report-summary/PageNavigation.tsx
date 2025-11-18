import { Box, Typography, Button, useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';

interface PageNavigationProps {
  currentPage: number;
  totalPages: number;
  onPreviousPage: () => void;
  onNextPage: () => void;
}

const usePageNavigationStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    separator: {
      width: '1px',
      height: '20px',
      backgroundColor: ComponentColors.BORDER_DEFAULT,
      margin: `0 ${theme.spacing(1)}`,
    },
    pageButton: {
      minWidth: '28px',
      height: '28px',
      padding: theme.spacing(0.5, 0.75),
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      color: ComponentColors.TEXT_WHITE,
      fontSize: '12px',
      fontWeight: 400,
      borderRadius: theme.spacing(0.5),
      border: 'none',
      cursor: 'pointer',
      '&:hover:not(:disabled)': {
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
      },
      '&:disabled': {
        opacity: 0.5,
        cursor: 'not-allowed',
      },
    },
    pageText: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '12px',
      fontWeight: 400,
      margin: `0 ${theme.spacing(0.5)}`,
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

