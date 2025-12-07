import { Box, Typography, Button } from '@mui/material';
import { usePageNavigationStyles } from './ReportSummary.styles';

interface PageNavigationProps {
  currentPage: number;
  totalPages: number;
  onPreviousPage: () => void;
  onNextPage: () => void;
}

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
      <Typography variant="caption" sx={styles.pageText}>/ {totalPages}</Typography>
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

