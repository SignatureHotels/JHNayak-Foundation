import { Box, Typography, useTheme } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import { COMPONENT_COLORS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { CompanyInfo } from '../../utils/types';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { alpha } from '@mui/material';

interface CompanyCardProps {
  company: CompanyInfo;
}

const useCompanyCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '320px',
      flexShrink: 0,
      maxWidth: '320px',
      overflow: 'hidden',
    },
    companySection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    iconContainer: {
      width: theme.spacing(6),
      height: theme.spacing(6),
      borderRadius: '50%',
      backgroundColor: themeColors.white,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      flexShrink: 0,
      padding: theme.spacing(0.25),
    },
    iconSquare: {
      width: theme.spacing(4.5),
      height: theme.spacing(4.5),
      ...commonStyles.borderRadius(0.5),
      backgroundColor: COMPONENT_COLORS.ICON_BG_BLUE,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
    iconDiamond: {
      width: theme.spacing(1.5),
      height: theme.spacing(1.5),
      backgroundColor: themeColors.red,
      transform: 'rotate(45deg)',
    },
    companyInfo: {
      ...commonStyles.flexColumnGap(0.5),
    },
    companyName: {
      color: themeColors.white,
      fontSize: theme.typography.h4.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h4.fontWeight,
      lineHeight: 1.25,
    },
    stockPrice: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
      lineHeight: 1.5,
    },
  };
};

const CompanyCard = ({ company }: CompanyCardProps) => {
  const styles = useCompanyCardStyles();

  const companySection = (
    <Box sx={styles.companySection}>
      <Box sx={styles.iconContainer}>
        <Box sx={styles.iconSquare}>
          <Box sx={styles.iconDiamond} />
        </Box>
      </Box>
      <Box sx={styles.companyInfo}>
        <Typography sx={styles.companyName}>{company.name}</Typography>
        <Typography sx={styles.stockPrice}>{company.stockPrice}</Typography>
      </Box>
    </Box>
  );

  return (
    <CardLayout variant="black" sx={styles.container}>
      <SectionHeader title={companySection} />
    </CardLayout>
  );
};

export default CompanyCard;

