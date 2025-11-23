import { useState } from 'react';
import { Box } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SummaryHeader from './SummaryHeader';
import reportSummaryImage from '../../../../assets/reportsummary.png';
import { useReportSummaryStyles } from './ReportSummary.styles';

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
