import { Box, Typography, Button, useTheme, alpha } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';

const useMicroportSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      backgroundColor: themeColors.black,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingY(2),
      ...commonStyles.paddingX(3),
    },
    leftSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    iconContainer: {
      width: theme.spacing(6),
      height: theme.spacing(6),
      ...commonStyles.borderRadius(0.75),
      backgroundColor: themeColors.white,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    iconCircle: {
      width: theme.spacing(4.5),
      height: theme.spacing(4.5),
      borderRadius: '50%',
      backgroundColor: '#2D4A7C', // Dark blue circle
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconDiamond: {
      width: theme.spacing(1.5),
      height: theme.spacing(1.5),
      backgroundColor: themeColors.red,
      transform: 'rotate(45deg)',
    },
    companyInfo: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    companyName: {
      color: themeColors.white,
      fontSize: theme.typography.h2.fontSize || '24px',
      fontFamily: theme.typography.fontFamily || 'Golos Text, sans-serif',
      fontWeight: theme.typography.h2.fontWeight || 600,
      lineHeight: 1.25,
      textTransform: 'uppercase',
    },
    stockPerformance: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignStart,
    },
    stockValue: {
      color: themeColors.green,
      fontSize: theme.typography.caption.fontSize || '12px',
      fontFamily: theme.typography.fontFamily || 'Golos Text, sans-serif',
      fontWeight: theme.typography.caption.fontWeight || 400,
      lineHeight: 1.5,
    },
    stockPercentage: {
      color: themeColors.green,
      fontSize: theme.typography.caption.fontSize || '12px',
      fontFamily: theme.typography.fontFamily || 'Golos Text, sans-serif',
      fontWeight: theme.typography.caption.fontWeight || 400,
      lineHeight: 1.5,
    },
    rightSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
    },
    earningsButton: {
      border: `1px solid ${themeColors.lightBlue}`,
      color: themeColors.lightBlue,
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(2),
      textTransform: 'none',
      minWidth: 'auto',
      backgroundColor: 'transparent',
      fontSize: theme.typography.button.fontSize || '14px',
      fontFamily: theme.typography.fontFamily || 'Golos Text, sans-serif',
      fontWeight: theme.typography.button.fontWeight || 500,
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.1),
        border: `1px solid ${themeColors.lightBlue}`,
      },
    },
    cashFlowButton: {
      border: '1px solid transparent',
      color: themeColors.lightBlue,
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(2),
      textTransform: 'none',
      minWidth: 'auto',
      backgroundColor: 'transparent',
      fontSize: theme.typography.button.fontSize || '14px',
      fontFamily: theme.typography.fontFamily || 'Golos Text, sans-serif',
      fontWeight: theme.typography.button.fontWeight || 500,
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.1),
      },
    },
  };
};

const MicroportSection = () => {
  const styles = useMicroportSectionStyles();

  const leftComponent = (
    <Box sx={styles.leftSection}>
      <Box sx={styles.iconContainer}>
        <Box sx={styles.iconCircle}>
          <Box sx={styles.iconDiamond} />
        </Box>
      </Box>
      <Box sx={styles.companyInfo}>
        <Typography sx={styles.companyName}>
          {COMPONENT_LABELS.MICROPORT}
        </Typography>
        <Box sx={styles.stockPerformance}>
          <Typography sx={styles.stockValue}>+2.24</Typography>
          <Typography sx={styles.stockPercentage}>+0.26%</Typography>
        </Box>
      </Box>
    </Box>
  );

  const rightComponent = (
    <Box sx={styles.rightSection}>
      <Button sx={styles.earningsButton}>{COMPONENT_LABELS.EARNINGS}</Button>
      <Button sx={styles.cashFlowButton}>{COMPONENT_LABELS.CASH_FLOW}</Button>
    </Box>
  );

  return (
    <CardLayout variant="grey" marginBottom={3} sx={styles.container}>
      <SectionHeader
        leftComponent={leftComponent}
        rightComponent={rightComponent}
      />
    </CardLayout>
  );
};

export default MicroportSection;
