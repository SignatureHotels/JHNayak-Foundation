import { useState } from 'react';
import { Box, useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import DocumentTitleSection from './DocumentTitleSection';
import PageNavigation from './PageNavigation';
import ZoomControls from './ZoomControls';
import ToolbarActions from './ToolbarActions';

interface SummaryHeaderProps {
  title?: string;
  currentPage?: number;
  totalPages?: number;
  zoomLevel?: number;
  onMenuClick?: () => void;
  onPreviousPage?: () => void;
  onNextPage?: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onZoomChange?: (zoom: number) => void;
  onFitToScreen?: () => void;
  onRotate?: () => void;
  onDownload?: () => void;
  onPrint?: () => void;
  onMoreOptions?: () => void;
}

const useSummaryHeaderStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: theme.spacing(1, 1.5),
      backgroundColor: themeColors.grey1,
      borderBottom: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      width: '98%',
      gap: theme.spacing(1),
      marginTop: theme.spacing(2),
    },
    middleSection: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(0.5),
      flex: 1,
      justifyContent: 'center',
    },
  };
};

const SummaryHeader = ({
  title = 'Annual Report',
  currentPage = 1,
  totalPages = 2,
  zoomLevel = 100,
  onMenuClick,
  onPreviousPage,
  onNextPage,
  onZoomIn,
  onZoomOut,
  onZoomChange,
  onFitToScreen,
  onRotate,
  onDownload,
  onPrint,
  onMoreOptions,
}: SummaryHeaderProps) => {
  const styles = useSummaryHeaderStyles();
  const [zoom, setZoom] = useState(zoomLevel);

  const handleZoomIn = () => {
    const newZoom = Math.min(zoom + 25, 200);
    setZoom(newZoom);
    if (onZoomIn) onZoomIn();
    if (onZoomChange) onZoomChange(newZoom);
  };

  const handleZoomOut = () => {
    const newZoom = Math.max(zoom - 25, 50);
    setZoom(newZoom);
    if (onZoomOut) onZoomOut();
    if (onZoomChange) onZoomChange(newZoom);
  };

  const handlePreviousPage = () => {
    if (currentPage > 1 && onPreviousPage) {
      onPreviousPage();
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages && onNextPage) {
      onNextPage();
    }
  };

  const handleFitToScreen = () => {
    setZoom(100);
    if (onFitToScreen) onFitToScreen();
    if (onZoomChange) onZoomChange(100);
  };

  const handleDownload = () => {
    if (onDownload) {
      onDownload();
    } else {
      console.log('Downloading report...');
    }
  };

  const handlePrint = () => {
    if (onPrint) {
      onPrint();
    } else {
      window.print();
    }
  };

  return (
    <Box sx={styles.container}>
      <DocumentTitleSection title={title} onMenuClick={onMenuClick} />
      <Box sx={styles.middleSection}>
        <PageNavigation
          currentPage={currentPage}
          totalPages={totalPages}
          onPreviousPage={handlePreviousPage}
          onNextPage={handleNextPage}
        />
        <ZoomControls
          zoom={zoom}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onZoomLevelClick={handleFitToScreen}
        />
      </Box>
      <ToolbarActions
        onFitToScreen={handleFitToScreen}
        onRotate={onRotate}
        onDownload={handleDownload}
        onPrint={handlePrint}
        onMoreOptions={onMoreOptions}
      />
    </Box>
  );
};

export default SummaryHeader;
