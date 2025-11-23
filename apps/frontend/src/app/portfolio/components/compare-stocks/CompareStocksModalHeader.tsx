import { Box, Typography, Button, IconButton, alpha } from '@mui/material';
import Icon from '@mdi/react';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { ComponentIcons, ComponentLabels } from '../../utils/constants';

interface CompareStocksModalHeaderProps {
  onClose: () => void;
  onDownload: () => void;
}

const useCompareStocksModalHeaderStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    headerContainer: {
      ...commonStyles.paddingX(3),
      ...commonStyles.paddingY(1.5),
      ...commonStyles.backgroundColor(themeColors.black),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    titleContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    title: {
      color: themeColors.white,
    },
    iconColor: themeColors.white,
    headerActions: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    downloadButton: {
      backgroundColor: 'transparent',
      color: themeColors.lightBlue,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      border: `1px solid ${themeColors.lightBlue}`,
      textTransform: 'none' as const,
      ...commonStyles.flexRowGap(0.5),
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.1),
        border: `1px solid ${themeColors.lightBlue}`,
      },
      '& svg': {
        color: themeColors.lightBlue,
      },
    },
    closeButton: {
      color: themeColors.white,
      ...commonStyles.padding(0.5),
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.1),
      },
    },
  };
};

const CompareStocksModalHeader = ({
  onClose,
  onDownload,
}: CompareStocksModalHeaderProps) => {
  const styles = useCompareStocksModalHeaderStyles();

  return (
    <Box sx={styles.headerContainer}>
      <SectionHeader
        title={
          <Box sx={styles.titleContainer}>
            <Icon
              path={ComponentIcons.COMPARE_STOCKS}
              size={1}
              color={styles.iconColor}
            />
            <Typography variant="h5" sx={styles.title}>
              {ComponentLabels.COMPARE_STOCKS}
            </Typography>
          </Box>
        }
        innerHeader={true}
        rightComponent={
          <Box sx={styles.headerActions}>
            <Button
              startIcon={<Icon path={ComponentIcons.DOWNLOAD} size={1} />}
              sx={styles.downloadButton}
              onClick={onDownload}
            >
              {ComponentLabels.DOWNLOAD}
            </Button>
            <IconButton onClick={onClose} sx={styles.closeButton} size="small">
              <Icon path={ComponentIcons.CLOSE} size={1} />
            </IconButton>
          </Box>
        }
      />
    </Box>
  );
};

export default CompareStocksModalHeader;
