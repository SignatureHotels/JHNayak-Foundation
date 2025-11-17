import { Box, Typography, Button, useTheme } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { ComponentColors, ComponentLabels } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';

const useMicroportSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      backgroundColor: themeColors.black,
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      borderRadius: theme.spacing(1),
      padding: `${theme.spacing(2)} ${theme.spacing(3)}`,
    },
    leftSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    iconContainer: {
      width: '48px',
      height: '48px',
      borderRadius: theme.spacing(0.75),
      backgroundColor: themeColors.white,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    iconCircle: {
      width: '36px',
      height: '36px',
      borderRadius: '50%',
      backgroundColor: ComponentColors.ICON_BG_BLUE,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconDiamond: {
      width: '12px',
      height: '12px',
      backgroundColor: themeColors.red,
      transform: 'rotate(45deg)',
    },
    companyInfo: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(2),
    },
    companyName: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '24px',
      fontWeight: 600,
      lineHeight: 1.25,
      textTransform: 'uppercase',
    },
    stockPerformance: {
      ...commonStyles.flexColumnGap(0),
      alignItems: 'flex-start',
    },
    stockValue: {
      color: ComponentColors.PRICE_POSITIVE,
      fontSize: '12px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    stockPercentage: {
      color: ComponentColors.PRICE_POSITIVE,
      fontSize: '12px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    rightSection: {
      display: 'flex',
      ...commonStyles.flexAlignCenter,
      gap: theme.spacing(2),
      flexShrink: 0,
    },
    earningsButton: {
      border: `1px solid ${ComponentColors.BUTTON_BORDER}`,
      color: ComponentColors.BUTTON_TEXT,
      borderRadius: theme.spacing(0.75),
      padding: `${theme.spacing(1)} ${theme.spacing(2)}`,
      textTransform: 'none',
      minWidth: 'auto',
      backgroundColor: 'transparent',
      '&:hover': {
        backgroundColor: 'rgba(79, 195, 247, 0.1)',
        border: `1px solid ${ComponentColors.BUTTON_BORDER}`,
      },
    },
    cashFlowButton: {
      border: '1px solid transparent',
      color: ComponentColors.BUTTON_TEXT,
      borderRadius: theme.spacing(0.75),
      padding: `${theme.spacing(1)} ${theme.spacing(2)}`,
      textTransform: 'none',
      minWidth: 'auto',
      backgroundColor: 'transparent',
      '&:hover': {
        backgroundColor: 'rgba(79, 195, 247, 0.1)',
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
          {ComponentLabels.MICROPORT}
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
      <Button sx={styles.earningsButton}>{ComponentLabels.EARNINGS}</Button>
      <Button sx={styles.cashFlowButton}>{ComponentLabels.CASH_FLOW}</Button>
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
