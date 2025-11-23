import { useState } from 'react';
import { Box } from '@mui/material';
import { alpha } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SummaryHeader from './SummaryHeader';
import reportSummaryImage from '../../../../assets/reportsummary.png';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

const useReportSummaryStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      height: '100%',
      minHeight: '400px',
      ...commonStyles.flexColumnGap(0),
    },
    content: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'flex-start',
      width: '100%',
      flex: 1,
      overflow: 'auto',
      ...commonStyles.padding(2),
    },
    imageContainer: {
      width: '80%',
      maxWidth: '900px',
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      backgroundColor: alpha(themeColors.white, 0.02),
      ...commonStyles.borderRadius(0.5),
      ...commonStyles.padding(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    image: {
      width: '100%',
      height: 'auto',
      objectFit: 'contain',
      display: 'block',
    },
  };
};

const ReportSummary = () => {
  const styles = useReportSummaryStyles();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages] = useState(2);
  const [zoomLevel, setZoomLevel] = useState(100);

  const handleMenuClick = () => {
    console.log('Menu clicked');
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleZoomChange = (zoom: number) => {
    setZoomLevel(zoom);
    console.log('Zoom changed to:', zoom);
  };

  const handleFitToScreen = () => {
    console.log('Fit to screen');
  };

  const handleRotate = () => {
    console.log('Rotate');
  };

  const handleDownload = () => {
    console.log('Downloading report...');
    // You can implement actual download logic here
  };

  const handlePrint = () => {
    window.print();
  };

  const handleMoreOptions = () => {
    console.log('More options');
  };

  return (
    <CardLayout variant="black" sx={styles.container}>
      <SummaryHeader
        title="Annual Report"
        currentPage={currentPage}
        totalPages={totalPages}
        zoomLevel={zoomLevel}
        onMenuClick={handleMenuClick}
        onPreviousPage={handlePreviousPage}
        onNextPage={handleNextPage}
        onZoomChange={handleZoomChange}
        onFitToScreen={handleFitToScreen}
        onRotate={handleRotate}
        onDownload={handleDownload}
        onPrint={handlePrint}
        onMoreOptions={handleMoreOptions}
      />
      <Box sx={styles.content}>
        <Box sx={styles.imageContainer}>
          <Box
            component="img"
            src={reportSummaryImage}
            alt="Annual Report"
            sx={styles.image}
          />
        </Box>
      </Box>
    </CardLayout>
  );
};

export default ReportSummary;
